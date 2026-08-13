package dev.statunox.monitors.infrastructure;

import dev.statunox.monitors.domain.Monitor;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MonitorRepository extends JpaRepository<Monitor, UUID> {
  Page<Monitor> findAllByUserId(UUID userId, Pageable pageable);

  List<Monitor> findAllByUserId(UUID userId);

  Optional<Monitor> findByIdAndUserId(UUID id, UUID userId);

  long countByUserId(UUID userId);

  @Query(
      "select m from Monitor m where m.enabled = true and m.nextCheckAt <= :now order by"
          + " m.nextCheckAt")
  @EntityGraph(attributePaths = "user")
  List<Monitor> findDue(@Param("now") Instant now, Pageable pageable);
}
