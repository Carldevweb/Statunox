package dev.statunox.auth.application;

import dev.statunox.auth.application.dto.AuthDtos.LoginRequest;
import dev.statunox.auth.application.dto.AuthDtos.RegisterRequest;
import dev.statunox.auth.application.dto.AuthDtos.UserResponse;
import dev.statunox.auth.domain.RefreshSession;
import dev.statunox.auth.infrastructure.RefreshSessionRepository;
import dev.statunox.common.api.ApiException;
import dev.statunox.security.CookieService;
import dev.statunox.security.TokenHash;
import dev.statunox.security.TokenService;
import dev.statunox.users.domain.Language;
import dev.statunox.users.domain.User;
import dev.statunox.users.infrastructure.UserRepository;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
  private final UserRepository users;
  private final PasswordEncoder passwords;
  private final TokenService tokens;
  private final CookieService cookies;
  private final AccountRecoveryService recovery;
  private final RefreshSessionRepository sessions;
  private final AuthEmailService emails;

  public AuthService(
      UserRepository users,
      PasswordEncoder passwords,
      TokenService tokens,
      CookieService cookies,
      AccountRecoveryService recovery,
      RefreshSessionRepository sessions,
      AuthEmailService emails) {
    this.users = users;
    this.passwords = passwords;
    this.tokens = tokens;
    this.cookies = cookies;
    this.recovery = recovery;
    this.sessions = sessions;
    this.emails = emails;
  }

  @Transactional
  public UserResponse register(RegisterRequest request, HttpServletResponse response) {
    String email = request.email().strip().toLowerCase(Locale.ROOT);
    if (users.existsByEmailIgnoreCase(email))
      throw ApiException.conflict("EMAIL_ALREADY_REGISTERED");
    User user = new User();
    user.setDisplayName(request.displayName().strip());
    user.setEmail(email);
    user.setPasswordHash(passwords.encode(request.password()));
    user.setLanguage(request.language() == null ? Language.FR : request.language());
    users.save(user);
    recovery.sendVerification(user);
    issue(user, response);
    return response(user);
  }

  @Transactional
  public UserResponse login(
      LoginRequest request, HttpServletResponse response, String ipAddress, String userAgent) {
    User user =
        users
            .findByEmailIgnoreCase(request.email().strip())
            .orElseThrow(() -> new BadCredentialsException("INVALID_CREDENTIALS"));
    if (!passwords.matches(request.password(), user.getPasswordHash())) {
      throw new BadCredentialsException("INVALID_CREDENTIALS");
    }
    issue(user, response);
    emails.sendLoginAlert(user, Instant.now(), ipAddress, userAgent);
    return response(user);
  }

  @Transactional
  public void refresh(String rawToken, HttpServletResponse response) {
    final UUID userId;
    try {
      userId = tokens.parse(rawToken, "refresh");
    } catch (RuntimeException ex) {
      throw new BadCredentialsException("REFRESH_TOKEN_INVALID", ex);
    }
    RefreshSession current =
        sessions
            .findByTokenHash(TokenHash.sha256(rawToken))
            .orElseThrow(() -> new BadCredentialsException("REFRESH_SESSION_NOT_FOUND"));
    Instant now = Instant.now();
    if (!current.getUser().getId().equals(userId)
        || current.getRevokedAt() != null
        || current.getExpiresAt().isBefore(now)) {
      throw new BadCredentialsException("REFRESH_SESSION_INVALID");
    }
    current.setRevokedAt(now);
    issue(current.getUser(), response);
  }

  @Transactional
  public void logout(String rawToken, HttpServletResponse response) {
    if (rawToken != null) {
      sessions
          .findByTokenHash(TokenHash.sha256(rawToken))
          .ifPresent(session -> session.setRevokedAt(Instant.now()));
    }
    cookies.clear(response);
  }

  private void issue(User user, HttpServletResponse response) {
    String refresh = tokens.createRefreshToken(user.getId());
    RefreshSession session = new RefreshSession();
    session.setUser(user);
    session.setTokenHash(TokenHash.sha256(refresh));
    session.setExpiresAt(Instant.now().plus(TokenService.REFRESH_TTL));
    sessions.save(session);
    cookies.setTokens(response, tokens.createAccessToken(user.getId()), refresh);
  }

  public static UserResponse response(User user) {
    return new UserResponse(
        user.getId(),
        user.getDisplayName(),
        user.getEmail(),
        user.getLanguage(),
        user.getTimezone(),
        user.isEmailNotificationsEnabled(),
        user.isEmailVerified());
  }
}
