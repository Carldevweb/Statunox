package dev.statunox.dashboard.api;

import dev.statunox.checks.application.CheckMetricsService;
import dev.statunox.dashboard.application.DashboardEventHub;
import dev.statunox.dashboard.application.DashboardService;
import dev.statunox.security.CurrentUser;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
  private final DashboardService dashboard;
  private final DashboardEventHub events;
  private final CurrentUser currentUser;
  private final CheckMetricsService metrics;

  public DashboardController(
      DashboardService dashboard,
      DashboardEventHub events,
      CurrentUser currentUser,
      CheckMetricsService metrics) {
    this.dashboard = dashboard;
    this.events = events;
    this.currentUser = currentUser;
    this.metrics = metrics;
  }

  @GetMapping("/summary")
  DashboardService.DashboardSummary summary() {
    return dashboard.summary();
  }

  @GetMapping(path = "/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
  SseEmitter events() {
    return events.subscribe(currentUser.id());
  }

  @GetMapping("/metrics")
  CheckMetricsService.MetricsResponse metrics(
      @org.springframework.web.bind.annotation.RequestParam(defaultValue = "24h") String period) {
    return metrics.forUser(currentUser.id(), period);
  }
}
