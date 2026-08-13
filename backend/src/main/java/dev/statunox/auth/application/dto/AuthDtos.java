package dev.statunox.auth.application.dto;

import dev.statunox.users.domain.Language;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public final class AuthDtos {
  private AuthDtos() {}

  public record RegisterRequest(
      @NotBlank @Size(max = 80) String displayName,
      @NotBlank @Email @Size(max = 320) String email,
      @NotBlank @Size(min = 12, max = 72) String password,
      Language language) {}

  public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}

  public record UserResponse(
      UUID id,
      String displayName,
      String email,
      Language language,
      String timezone,
      boolean emailNotificationsEnabled,
      boolean emailVerified) {}
}
