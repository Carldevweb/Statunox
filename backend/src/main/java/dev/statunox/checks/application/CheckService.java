package dev.statunox.checks.application;

import dev.statunox.checks.domain.CheckResult;
import dev.statunox.checks.infrastructure.CheckResultRepository;
import dev.statunox.checks.infrastructure.HttpCheckClient;
import dev.statunox.dashboard.application.DashboardEventHub;
import dev.statunox.incidents.domain.Incident;
import dev.statunox.incidents.domain.IncidentStatus;
import dev.statunox.incidents.infrastructure.IncidentRepository;
import dev.statunox.monitors.domain.Monitor;
import dev.statunox.monitors.domain.MonitorStatus;
import dev.statunox.monitors.infrastructure.MonitorRepository;
import dev.statunox.notifications.application.NotificationService;
import dev.statunox.notifications.domain.NotificationType;
import java.time.Instant;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CheckService {
  private final MonitorRepository monitors;
  private final CheckResultRepository checks;
  private final IncidentRepository incidents;
  private final HttpCheckClient client;
  private final NotificationService notifications;
  private final DashboardEventHub events;

  public CheckService(
      MonitorRepository monitors,
      CheckResultRepository checks,
      IncidentRepository incidents,
      HttpCheckClient client,
      NotificationService notifications,
      DashboardEventHub events) {
    this.monitors = monitors;
    this.checks = checks;
    this.incidents = incidents;
    this.client = client;
    this.notifications = notifications;
    this.events = events;
  }

  @Transactional
  public void execute(Monitor monitor) {
    if (!monitor.isEnabled()) return;
    var outcome = client.execute(monitor.getUrl(), monitor.getExpectedStatus());
    Instant now = Instant.now();
    CheckResult result = new CheckResult();
    result.setMonitor(monitor);
    result.setCheckedAt(now);
    result.setAvailable(outcome.available());
    result.setHttpStatus(outcome.httpStatus());
    result.setResponseTimeMs(outcome.responseTimeMs());
    result.setErrorMessage(outcome.errorCode());
    checks.save(result);

    monitor.setLastCheckedAt(now);
    monitor.setLastHttpStatus(outcome.httpStatus());
    monitor.setLastResponseTimeMs(outcome.responseTimeMs());
    monitor.setNextCheckAt(now.plusSeconds(monitor.getFrequencyMinutes() * 60L));
    if (outcome.available()) onSuccess(monitor, now);
    else onFailure(monitor, outcome, now);
    monitors.save(monitor);
    events.publish(
        monitor.getUser().getId(),
        new MonitorChanged(monitor.getId(), monitor.getCurrentStatus(), now));
  }

  private void onSuccess(Monitor monitor, Instant now) {
    monitor.setConsecutiveFailures(0);
    monitor.setCurrentStatus(
        monitor.getLastResponseTimeMs() > monitor.getDegradedThresholdMs()
            ? MonitorStatus.DEGRADED
            : MonitorStatus.OPERATIONAL);
    incidents
        .findByMonitorIdAndStatus(monitor.getId(), IncidentStatus.OPEN)
        .ifPresent(
            incident -> {
              incident.setStatus(IncidentStatus.RESOLVED);
              incident.setResolvedAt(now);
              incidents.save(incident);
              notifications.sendOnce(incident, NotificationType.RECOVERY);
            });
  }

  private void onFailure(Monitor monitor, HttpCheckClient.Outcome outcome, Instant now) {
    int failures = monitor.getConsecutiveFailures() + 1;
    monitor.setConsecutiveFailures(failures);
    monitor.setCurrentStatus(failures >= 2 ? MonitorStatus.DOWN : MonitorStatus.DEGRADED);
    if (failures >= 2
        && incidents.findByMonitorIdAndStatus(monitor.getId(), IncidentStatus.OPEN).isEmpty()) {
      Incident incident = new Incident();
      incident.setMonitor(monitor);
      incident.setStatus(IncidentStatus.OPEN);
      incident.setCause(outcome.errorCode() == null ? "CHECK_FAILED" : outcome.errorCode());
      incident.setExpectedStatus(monitor.getExpectedStatus());
      incident.setReceivedStatus(outcome.httpStatus());
      incident.setStartedAt(now);
      incidents.save(incident);
      notifications.sendOnce(incident, NotificationType.INCIDENT);
    }
  }

  public record MonitorChanged(java.util.UUID monitorId, MonitorStatus status, Instant checkedAt) {}
}
