package dev.statunox.auth.infrastructure;

import dev.statunox.auth.domain.RefreshSession;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RefreshSessionRepository extends JpaRepository<RefreshSession, UUID> {
  Optional<RefreshSession> findByTokenHash(String tokenHash);

  @Modifying
  @Query(
      """
      update RefreshSession s
      set s.revokedAt = :revokedAt
      where s.user.id = :userId and s.revokedAt is null
      """)
  int revokeAllActive(@Param("userId") UUID userId, @Param("revokedAt") Instant revokedAt);
}
