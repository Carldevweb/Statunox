package dev.statunox.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.clearInvocations;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import dev.statunox.notifications.application.EmailCopyCatalog;
import dev.statunox.notifications.application.port.EmailProvider;
import dev.statunox.users.domain.Language;
import jakarta.servlet.http.Cookie;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

@SpringBootTest(properties = "statunox.scheduling.enabled=false")
@AutoConfigureMockMvc
@Testcontainers(disabledWithoutDocker = true)
class AuthMonitorIntegrationTest {
  private static final String PASSWORD = "A-strong-password-123";

  @Container @ServiceConnection
  static final PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17-alpine");

  @Autowired MockMvc mvc;

  @Autowired EmailCopyCatalog emailCopy;

  @MockitoBean EmailProvider emailProvider;

  @Test
  void authenticatesIsolatesAccountsAndRotatesRefreshSessions() throws Exception {
    Session owner = register("Owner");
    verify(emailProvider)
        .send(
            eq(owner.email()),
            eq(emailCopy.text(Language.EN, "registration.subject")),
            anyString(),
            anyString());
    clearInvocations(emailProvider);

    mvc.perform(
            post("/api/auth/login")
                .header("User-Agent", "Statunox integration test")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {
                      "email": "%s",
                      "password": "%s"
                    }
                    """
                        .formatted(owner.email(), PASSWORD)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.email").value(owner.email()));
    verify(emailProvider)
        .send(
            eq(owner.email()),
            eq(emailCopy.text(Language.EN, "login.subject")),
            anyString(),
            anyString());
    clearInvocations(emailProvider);

    mvc.perform(
            post("/api/auth/forgot-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {"email": "%s"}
                    """
                        .formatted(owner.email())))
        .andExpect(status().isAccepted());
    verify(emailProvider)
        .send(
            eq(owner.email()),
            eq(emailCopy.text(Language.EN, "passwordReset.subject")),
            anyString(),
            anyString());

    mvc.perform(get("/api/auth/me").with(cookies(owner.access()))).andExpect(status().isOk());
    Csrf csrf = csrf(owner.access());

    MvcResult created =
        mvc.perform(
                post("/api/monitors")
                    .with(cookies(owner.access(), csrf.cookie()))
                    .header("X-XSRF-TOKEN", csrf.cookie().getValue())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        """
                        {
                          "name": "Public API",
                          "url": "https://1.1.1.1",
                          "enabled": false,
                          "frequencyMinutes": 5,
                          "expectedStatus": 200,
                          "degradedThresholdMs": 1000
                        }
                        """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.name").value("Public API"))
            .andExpect(jsonPath("$.status").value("PAUSED"))
            .andExpect(jsonPath("$.availability30d").value(0.0))
            .andReturn();

    UUID monitorId =
        UUID.fromString(JsonPath.read(created.getResponse().getContentAsString(), "$.id"));
    mvc.perform(get("/api/monitors/{id}", monitorId).with(cookies(owner.access())))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(monitorId.toString()));

    Session outsider = register("Outsider");
    mvc.perform(get("/api/monitors/{id}", monitorId).with(cookies(outsider.access())))
        .andExpect(status().isNotFound());

    MvcResult refreshed =
        mvc.perform(post("/api/auth/refresh").with(cookies(owner.refresh())))
            .andExpect(status().isOk())
            .andReturn();
    Cookie rotatedRefresh = cookie(refreshed, "STATUNOX_REFRESH");
    assertThat(rotatedRefresh.getValue()).isNotEqualTo(owner.refresh().getValue());

    mvc.perform(post("/api/auth/refresh").with(cookies(owner.refresh())))
        .andExpect(status().isUnauthorized());
    mvc.perform(post("/api/auth/refresh").with(cookies(rotatedRefresh))).andExpect(status().isOk());
  }

  private Session register(String displayName) throws Exception {
    String email = displayName.toLowerCase() + "-" + UUID.randomUUID() + "@example.com";
    MvcResult result =
        mvc.perform(
                post("/api/auth/register")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        """
                        {
                          "displayName": "%s",
                          "email": "%s",
                          "password": "%s",
                          "language": "EN"
                        }
                        """
                            .formatted(displayName, email, PASSWORD)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.email").value(email))
            .andReturn();
    return new Session(
        cookie(result, "STATUNOX_ACCESS"), cookie(result, "STATUNOX_REFRESH"), email);
  }

  private Csrf csrf(Cookie access) throws Exception {
    MvcResult result =
        mvc.perform(get("/api/auth/csrf").with(cookies(access)))
            .andExpect(status().isOk())
            .andReturn();
    return new Csrf(cookie(result, "XSRF-TOKEN"));
  }

  private static Cookie cookie(MvcResult result, String name) {
    Cookie cookie = result.getResponse().getCookie(name);
    if (cookie == null) throw new AssertionError("Missing " + name + " cookie");
    return cookie;
  }

  private static RequestPostProcessor cookies(Cookie... cookies) {
    return request -> {
      request.setCookies(cookies);
      return request;
    };
  }

  private record Session(Cookie access, Cookie refresh, String email) {}

  private record Csrf(Cookie cookie) {}
}
