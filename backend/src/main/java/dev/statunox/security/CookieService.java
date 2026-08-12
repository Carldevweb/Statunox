package dev.statunox.security;

import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

@Service
public class CookieService {
  private final boolean secure;

  public CookieService(@Value("${statunox.security.cookie-secure}") boolean secure) {
    this.secure = secure;
  }

  public void setTokens(HttpServletResponse response, String access, String refresh) {
    add(response, "STATUNOX_ACCESS", access, Duration.ofMinutes(15), "/");
    add(response, "STATUNOX_REFRESH", refresh, Duration.ofDays(14), "/api/auth");
  }

  public void clear(HttpServletResponse response) {
    add(response, "STATUNOX_ACCESS", "", Duration.ZERO, "/");
    add(response, "STATUNOX_REFRESH", "", Duration.ZERO, "/api/auth");
  }

  private void add(
      HttpServletResponse response, String name, String value, Duration age, String path) {
    response.addHeader(
        HttpHeaders.SET_COOKIE,
        ResponseCookie.from(name, value)
            .httpOnly(true)
            .secure(secure)
            .sameSite("Lax")
            .path(path)
            .maxAge(age)
            .build()
            .toString());
  }
}
