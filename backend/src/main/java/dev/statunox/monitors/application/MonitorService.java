package dev.statunox.monitors.application;

import dev.statunox.checks.application.CheckMetricsService;
import dev.statunox.checks.application.CheckService;
import dev.statunox.checks.domain.CheckResult;
import dev.statunox.checks.infrastructure.CheckResultRepository;
import dev.statunox.common.api.ApiException;
import dev.statunox.monitors.application.dto.MonitorDtos.MonitorRequest;
import dev.statunox.monitors.application.dto.MonitorDtos.MonitorResponse;
import dev.statunox.monitors.domain.Monitor;
import dev.statunox.monitors.domain.MonitorStatus;
import dev.statunox.monitors.infrastructure.MonitorRepository;
import dev.statunox.security.CurrentUser;
import dev.statunox.security.SafeUrlValidator;
import java.time.Duration;
import java.time.Instant;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MonitorService {
  private static final Set<Short> FREQUENCIES =
      Set.of((short) 5, (short) 15, (short) 30, (short) 60);
  private final MonitorRepository monitors;
  private final CheckResultRepository checks;
  private final CurrentUser currentUser;
  private final SafeUrlValidator urlValidator;
  private final CheckMetricsService metrics;
  private final CheckService checkService;

  public MonitorService(
      MonitorRepository monitors,
      CheckResultRepository checks,
      CurrentUser currentUser,
      SafeUrlValidator urlValidator,
      CheckMetricsService metrics,
      CheckService checkService) {
    this.monitors = monitors;
    this.checks = checks;
    this.currentUser = currentUser;
    this.urlValidator = urlValidator;
    this.metrics = metrics;
    this.checkService = checkService;
  }

  @Transactional(readOnly = true)
  public Page<MonitorResponse> list(int page, int size) {
    var pageable =
        PageRequest.of(
            Math.max(0, page),
            Math.min(Math.max(size, 1), 100),
            Sort.by(Sort.Direction.DESC, "createdAt"));
    return monitors.findAllByUserId(currentUser.id(), pageable).map(this::response);
  }

  @Transactional(readOnly = true)
  public MonitorResponse get(UUID id) {
    return response(requireOwned(id));
  }

  @Transactional
  public MonitorResponse create(MonitorRequest request) {
    if (monitors.countByUserId(currentUser.id()) >= 20) {
      throw ApiException.badRequest("MONITOR_LIMIT_REACHED");
    }
    validate(request);
    Monitor monitor = new Monitor();
    monitor.setUser(currentUser.require());
    apply(monitor, request);
    return response(monitors.save(monitor));
  }

  @Transactional
  public MonitorResponse update(UUID id, MonitorRequest request) {
    validate(request);
    Monitor monitor = requireOwned(id);
    apply(monitor, request);
    return response(monitor);
  }

  @Transactional
  public void delete(UUID id) {
    monitors.delete(requireOwned(id));
  }

  @Transactional
  public MonitorResponse runNow(UUID id) {
    Monitor monitor = requireOwned(id);
    if (!monitor.isEnabled()) throw ApiException.badRequest("MONITOR_PAUSED");
    checkService.execute(monitor);
    return response(monitor);
  }

  @Transactional(readOnly = true)
  public CheckMetricsService.MetricsResponse metrics(UUID id, String period) {
    requireOwned(id);
    return metrics.forMonitor(id, period);
  }

  @Transactional(readOnly = true)
  public Page<CheckHistoryItem> history(UUID id, int page, int size) {
    requireOwned(id);
    return checks
        .findAllByMonitorIdOrderByCheckedAtDesc(
            id, PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100)))
        .map(CheckHistoryItem::from);
  }

  private Monitor requireOwned(UUID id) {
    return monitors
        .findByIdAndUserId(id, currentUser.id())
        .orElseThrow(() -> ApiException.notFound("MONITOR_NOT_FOUND"));
  }

  private void validate(MonitorRequest request) {
    if (!FREQUENCIES.contains(request.frequencyMinutes())) {
      throw ApiException.badRequest("MONITOR_FREQUENCY_INVALID");
    }
    urlValidator.validate(request.url());
  }

  private void apply(Monitor monitor, MonitorRequest request) {
    boolean wasEnabled = monitor.isEnabled();
    monitor.setName(request.name().strip());
    monitor.setUrl(request.url().strip());
    monitor.setEnabled(request.enabled());
    monitor.setFrequencyMinutes(request.frequencyMinutes());
    monitor.setExpectedStatus(request.expectedStatus());
    monitor.setDegradedThresholdMs(request.degradedThresholdMs());
    if (!request.enabled()) {
      monitor.setCurrentStatus(MonitorStatus.PAUSED);
    } else if (!wasEnabled) {
      monitor.setCurrentStatus(MonitorStatus.DEGRADED);
      monitor.setConsecutiveFailures(0);
      monitor.setNextCheckAt(Instant.now());
    }
  }

  private MonitorResponse response(Monitor m) {
    return new MonitorResponse(
        m.getId(),
        m.getName(),
        m.getUrl(),
        m.isEnabled(),
        m.getFrequencyMinutes(),
        m.getExpectedStatus(),
        m.getDegradedThresholdMs(),
        m.getCurrentStatus(),
        m.getLastHttpStatus(),
        m.getLastResponseTimeMs(),
        m.getLastCheckedAt(),
        m.getCreatedAt(),
        metrics.availability(m.getId(), Duration.ofDays(30)));
  }

  public record CheckHistoryItem(
      UUID id,
      Instant checkedAt,
      boolean available,
      Integer httpStatus,
      Long responseTimeMs,
      String errorCode) {
    static CheckHistoryItem from(CheckResult c) {
      return new CheckHistoryItem(
          c.getId(),
          c.getCheckedAt(),
          c.isAvailable(),
          c.getHttpStatus(),
          c.getResponseTimeMs(),
          c.getErrorMessage());
    }
  }
}
