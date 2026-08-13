package dev.statunox.auth.application;

import dev.statunox.auth.domain.AccountToken;
import dev.statunox.auth.domain.AccountTokenType;
import dev.statunox.auth.infrastructure.AccountTokenRepository;
import dev.statunox.auth.infrastructure.RefreshSessionRepository;
import dev.statunox.common.api.ApiException;
import dev.statunox.security.TokenHash;
import dev.statunox.users.domain.User;
import dev.statunox.users.infrastructure.UserRepository;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AccountRecoveryService {
  private final AccountTokenRepository tokens;
  private final UserRepository users;
  private final PasswordEncoder passwords;
  private final RefreshSessionRepository sessions;
  private final AuthEmailService emails;
  private final SecureRandom random = new SecureRandom();

  public AccountRecoveryService(
      AccountTokenRepository tokens,
      UserRepository users,
      PasswordEncoder passwords,
      RefreshSessionRepository sessions,
      AuthEmailService emails) {
    this.tokens = tokens;
    this.users = users;
    this.passwords = passwords;
    this.sessions = sessions;
    this.emails = emails;
  }

  @Transactional
  public void sendVerification(User user) {
    String raw = create(user, AccountTokenType.EMAIL_VERIFICATION, Duration.ofHours(24));
    emails.sendVerification(user, raw);
  }

  @Transactional
  public void requestPasswordReset(String emailAddress) {
    users
        .findByEmailIgnoreCase(emailAddress.strip())
        .ifPresent(
            user -> {
              String raw = create(user, AccountTokenType.PASSWORD_RESET, Duration.ofMinutes(30));
              emails.sendPasswordReset(user, raw);
            });
  }

  @Transactional
  public void verifyEmail(String raw) {
    AccountToken token = require(raw, AccountTokenType.EMAIL_VERIFICATION);
    token.getUser().setEmailVerified(true);
    token.setUsedAt(Instant.now());
  }

  @Transactional
  public void resetPassword(String raw, String password) {
    AccountToken token = require(raw, AccountTokenType.PASSWORD_RESET);
    token.getUser().setPasswordHash(passwords.encode(password));
    token.setUsedAt(Instant.now());
    sessions.revokeAllActive(token.getUser().getId(), Instant.now());
  }

  private String create(User user, AccountTokenType type, Duration duration) {
    tokens.deleteByUserIdAndType(user.getId(), type);
    byte[] bytes = new byte[32];
    random.nextBytes(bytes);
    String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    AccountToken token = new AccountToken();
    token.setUser(user);
    token.setType(type);
    token.setTokenHash(TokenHash.sha256(raw));
    token.setExpiresAt(Instant.now().plus(duration));
    tokens.save(token);
    return raw;
  }

  private AccountToken require(String raw, AccountTokenType type) {
    AccountToken token =
        tokens
            .findByTokenHashAndType(TokenHash.sha256(raw), type)
            .orElseThrow(() -> ApiException.badRequest("TOKEN_INVALID"));
    if (token.getUsedAt() != null || token.getExpiresAt().isBefore(Instant.now())) {
      throw ApiException.badRequest("TOKEN_EXPIRED_OR_USED");
    }
    return token;
  }
}
