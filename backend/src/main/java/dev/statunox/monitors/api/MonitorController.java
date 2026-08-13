package dev.statunox.monitors.api;

import dev.statunox.monitors.application.MonitorService;
import dev.statunox.monitors.application.MonitorService.CheckHistoryItem;
import dev.statunox.monitors.application.dto.MonitorDtos.MonitorRequest;
import dev.statunox.monitors.application.dto.MonitorDtos.MonitorResponse;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/monitors")
public class MonitorController {
  private final MonitorService service;

  public MonitorController(MonitorService service) {
    this.service = service;
  }

  @GetMapping
  Page<MonitorResponse> list(
      @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
    return service.list(page, size);
  }

  @GetMapping("/{id}")
  MonitorResponse get(@PathVariable UUID id) {
    return service.get(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  MonitorResponse create(@Valid @RequestBody MonitorRequest request) {
    return service.create(request);
  }

  @PutMapping("/{id}")
  MonitorResponse update(@PathVariable UUID id, @Valid @RequestBody MonitorRequest request) {
    return service.update(id, request);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  void delete(@PathVariable UUID id) {
    service.delete(id);
  }

  @GetMapping("/{id}/checks")
  Page<CheckHistoryItem> history(
      @PathVariable UUID id,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "50") int size) {
    return service.history(id, page, size);
  }

  @PostMapping("/{id}/checks")
  MonitorResponse runNow(@PathVariable UUID id) {
    return service.runNow(id);
  }

  @GetMapping("/{id}/metrics")
  dev.statunox.checks.application.CheckMetricsService.MetricsResponse metrics(
      @PathVariable UUID id, @RequestParam(defaultValue = "24h") String period) {
    return service.metrics(id, period);
  }
}
