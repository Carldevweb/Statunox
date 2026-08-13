package dev.statunox.auth.api;

import dev.statunox.auth.application.AccountRecoveryService;
import dev.statunox.auth.application.AuthService;
import dev.statunox.auth.application.dto.AuthDtos.LoginRequest;
import dev.statunox.auth.application.dto.AuthDtos.RegisterRequest;
import dev.statunox.auth.application.dto.AuthDtos.UserResponse;
import dev.statunox.common.api.ApiException;
import dev.statunox.security.CurrentUser;
import dev.statunox.security.JwtCookieAuthenticationFilter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final AuthService auth;
  private final CurrentUser currentUser;
  private final AccountRecoveryService recovery;

  public AuthController(
      AuthService auth, CurrentUser currentUser, AccountRecoveryService recovery) {
    this.auth = auth;
    this.currentUser = currentUser;
    this.recovery = recovery;
  }

  @GetMapping("/csrf")
  public Map<String, String> csrf(CsrfToken token) {
    return Map.of("token", token.getToken());
  }

  @PostMapping("/register")
  @ResponseStatus(HttpStatus.CREATED)
  public UserResponse register(
      @Valid @RequestBody RegisterRequest request, HttpServletResponse response) {
    return auth.register(request, response);
  }

  @PostMapping("/login")
  public UserResponse login(
      @Valid @RequestBody LoginRequest request,
      HttpServletRequest httpRequest,
      HttpServletResponse response) {
    return auth.login(
        request, response, httpRequest.getRemoteAddr(), httpRequest.getHeader("User-Agent"));
  }

  @PostMapping("/refresh")
  public void refresh(HttpServletRequest request, HttpServletResponse response) {
    String token =
        JwtCookieAuthenticationFilter.token(request, "STATUNOX_REFRESH")
            .orElseThrow(() -> ApiException.badRequest("REFRESH_TOKEN_MISSING"));
    auth.refresh(token, response);
  }

  @PostMapping("/logout")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void logout(HttpServletRequest request, HttpServletResponse response) {
    auth.logout(
        JwtCookieAuthenticationFilter.token(request, "STATUNOX_REFRESH").orElse(null), response);
  }

  @GetMapping("/me")
  public UserResponse me() {
    return AuthService.response(currentUser.require());
  }

  @PostMapping("/forgot-password")
  @ResponseStatus(HttpStatus.ACCEPTED)
  public void forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
    recovery.requestPasswordReset(request.email());
  }

  @PostMapping("/reset-password")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
    recovery.resetPassword(request.token(), request.password());
  }

  @PostMapping("/verify-email")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void verifyEmail(@Valid @RequestBody TokenRequest request) {
    recovery.verifyEmail(request.token());
  }

  @PostMapping("/resend-verification")
  @ResponseStatus(HttpStatus.ACCEPTED)
  public void resendVerification() {
    recovery.sendVerification(currentUser.require());
  }

  public record ForgotPasswordRequest(@NotBlank @Email String email) {}

  public record ResetPasswordRequest(
      @NotBlank String token, @NotBlank @Size(min = 12, max = 72) String password) {}

  public record TokenRequest(@NotBlank String token) {}
}
