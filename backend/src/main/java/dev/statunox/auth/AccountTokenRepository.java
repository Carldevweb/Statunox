package dev.statunox.auth;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountTokenRepository extends JpaRepository<AccountToken, UUID> {
    Optional<AccountToken> findByTokenHashAndType(String tokenHash, AccountTokenType type);
    void deleteByUserIdAndType(UUID userId, AccountTokenType type);
}

