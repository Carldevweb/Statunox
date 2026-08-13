package dev.statunox.auth.infrastructure;

import dev.statunox.auth.domain.AccountToken;
import dev.statunox.auth.domain.AccountTokenType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountTokenRepository extends JpaRepository<AccountToken, UUID> {
  Optional<AccountToken> findByTokenHashAndType(String tokenHash, AccountTokenType type);

  void deleteByUserIdAndType(UUID userId, AccountTokenType type);
}
