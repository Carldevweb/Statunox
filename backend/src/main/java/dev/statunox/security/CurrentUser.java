package dev.statunox.security;

import dev.statunox.common.api.ApiException;
import dev.statunox.users.domain.User;
import dev.statunox.users.infrastructure.UserRepository;
import java.util.UUID;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class CurrentUser {
  private final UserRepository users;

  public CurrentUser(UserRepository users) {
    this.users = users;
  }

  public UUID id() {
    return UUID.fromString(SecurityContextHolder.getContext().getAuthentication().getName());
  }

  public User require() {
    return users.findById(id()).orElseThrow(() -> ApiException.notFound("USER_NOT_FOUND"));
  }
}
