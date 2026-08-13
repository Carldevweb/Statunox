package dev.statunox.dashboard.application;

import dev.statunox.checks.infrastructure.CheckResultRepository;
import dev.statunox.incidents.application.dto.IncidentResponse;
import dev.statunox.incidents.domain.IncidentStatus;
import dev.statunox.incidents.infrastructure.IncidentRepository;
import dev.statunox.monitors.domain.Monitor;
import dev.statunox.monitors.domain.MonitorStatus;
import dev.statunox.monitors.infrastructure.MonitorRepository;
import dev.statunox.security.CurrentUser;
import java.time.Instant;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {
  private final MonitorRepository monitors;
  private final CheckResultRepository checks;
  private final IncidentRepository incidents;
  private final CurrentUser currentUser;

  public DashboardService(
      MonitorRepository monitors,
      CheckResultRepository checks,
      IncidentRepository incidents,
      CurrentUser currentUser) {
    this.monitors = monitors;
    this.checks = checks;
    this.incidents = incidents;
    this.currentUser = currentUser;
  }

  @Transactional(readOnly = true)
  public DashboardSummary summary() {
    var userId = currentUser.id();
    List<Monitor> all = monitors.findAllByUserId(userId);
    long operational =
        all.stream().filter(m -> m.getCurrentStatus() == MonitorStatus.OPERATIONAL).count();
    long degraded =
        all.stream().filter(m -> m.getCurrentStatus() == MonitorStatus.DEGRADED).count();
    long down = all.stream().filter(m -> m.getCurrentStatus() == MonitorStatus.DOWN).count();
    double averageResponse =
        all.stream()
            .map(Monitor::getLastResponseTimeMs)
            .filter(java.util.Objects::nonNull)
            .mapToLong(Long::longValue)
            .average()
            .orElse(0);
    Instant since = Instant.now().minusSeconds(30L * 24 * 60 * 60);
    long executed = 0;
    long successful = 0;
    for (Monitor monitor : all) {
      executed += checks.countExecuted(monitor.getId(), since);
      successful += checks.countSuccessful(monitor.getId(), since);
    }
    double availability = executed == 0 ? 100 : successful * 100.0 / executed;
    List<IncidentResponse> recent =
        incidents.findTop5ByMonitorUserIdOrderByStartedAtDesc(userId).stream()
            .map(IncidentResponse::from)
            .toList();
    return new DashboardSummary(
        all.size(),
        operational,
        degraded,
        down,
        incidents.countByMonitorUserIdAndStatus(userId, IncidentStatus.OPEN),
        Math.round(availability * 100.0) / 100.0,
        Math.round(averageResponse),
        recent);
  }

  public record DashboardSummary(
      long total,
      long operational,
      long degraded,
      long down,
      long openIncidents,
      double availability30d,
      long averageResponseMs,
      List<IncidentResponse> recentIncidents) {}
}
