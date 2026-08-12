package dev.statunox.incidents;

import dev.statunox.common.api.ApiException;
import dev.statunox.security.CurrentUser;
import java.time.Instant;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/incidents")
public class IncidentController {
  private final IncidentRepository incidents;
  private final CurrentUser currentUser;

  public IncidentController(IncidentRepository incidents, CurrentUser currentUser) {
    this.incidents = incidents;
    this.currentUser = currentUser;
  }

  @GetMapping
  Page<IncidentResponse> list(
      @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
    var pageable =
        PageRequest.of(
            Math.max(page, 0),
            Math.min(Math.max(size, 1), 100),
            Sort.by(Sort.Direction.DESC, "startedAt"));
    return incidents.findAllByMonitorUserId(currentUser.id(), pageable).map(IncidentResponse::from);
  }

  @GetMapping("/{id}")
  IncidentResponse get(@PathVariable UUID id) {
    return incidents
        .findByIdAndMonitorUserId(id, currentUser.id())
        .map(IncidentResponse::from)
        .orElseThrow(() -> ApiException.notFound("INCIDENT_NOT_FOUND"));
  }

  public record IncidentResponse(
      UUID id,
      UUID monitorId,
      String monitorName,
      IncidentStatus status,
      String causeCode,
      int expectedStatus,
      Integer receivedStatus,
      Instant startedAt,
      Instant resolvedAt,
      long durationSeconds) {
    public static IncidentResponse from(Incident incident) {
      return new IncidentResponse(
          incident.getId(),
          incident.getMonitor().getId(),
          incident.getMonitor().getName(),
          incident.getStatus(),
          incident.getCause(),
          incident.getExpectedStatus(),
          incident.getReceivedStatus(),
          incident.getStartedAt(),
          incident.getResolvedAt(),
          incident.durationSeconds());
    }
  }
}
