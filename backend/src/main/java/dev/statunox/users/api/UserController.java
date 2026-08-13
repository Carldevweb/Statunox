package dev.statunox.users.api;

import dev.statunox.auth.application.AuthService;
import dev.statunox.auth.application.dto.AuthDtos.UserResponse;
import dev.statunox.common.api.ApiException;
import dev.statunox.security.CurrentUser;
import dev.statunox.users.domain.Language;
import dev.statunox.users.domain.User;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.DateTimeException;
import java.time.ZoneId;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users/me")
public class UserController {
  private final CurrentUser currentUser;

  public UserController(CurrentUser currentUser) {
    this.currentUser = currentUser;
  }

  @PatchMapping
  @Transactional
  UserResponse update(@Valid @RequestBody SettingsRequest request) {
    User user = currentUser.require();
    try {
      ZoneId.of(request.timezone());
    } catch (DateTimeException exception) {
      throw ApiException.badRequest("TIMEZONE_INVALID");
    }
    user.setDisplayName(request.displayName().strip());
    user.setLanguage(request.language());
    user.setTimezone(request.timezone());
    user.setEmailNotificationsEnabled(request.emailNotificationsEnabled());
    return AuthService.response(user);
  }

  public record SettingsRequest(
      @NotBlank @Size(max = 80) String displayName,
      @NotNull Language language,
      @NotBlank @Size(max = 64) String timezone,
      boolean emailNotificationsEnabled) {}
}
