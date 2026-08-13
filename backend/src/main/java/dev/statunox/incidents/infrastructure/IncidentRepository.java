package dev.statunox.incidents.infrastructure;

import dev.statunox.incidents.domain.Incident;
import dev.statunox.incidents.domain.IncidentStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IncidentRepository extends JpaRepository<Incident, UUID> {
  Optional<Incident> findByMonitorIdAndStatus(UUID monitorId, IncidentStatus status);

  @EntityGraph(attributePaths = "monitor")
  Page<Incident> findAllByMonitorUserId(UUID userId, Pageable pageable);

  @EntityGraph(attributePaths = "monitor")
  Optional<Incident> findByIdAndMonitorUserId(UUID id, UUID userId);

  @EntityGraph(attributePaths = "monitor")
  List<Incident> findTop5ByMonitorUserIdOrderByStartedAtDesc(UUID userId);

  long countByMonitorUserIdAndStatus(UUID userId, IncidentStatus status);
}
