package dev.statunox.incidents.api;

import dev.statunox.incidents.application.IncidentQueryService;
import dev.statunox.incidents.application.dto.IncidentResponse;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/incidents")
public class IncidentController {
  private final IncidentQueryService incidents;

  public IncidentController(IncidentQueryService incidents) {
    this.incidents = incidents;
  }

  @GetMapping
  Page<IncidentResponse> list(
      @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
    return incidents.list(page, size);
  }

  @GetMapping("/{id}")
  IncidentResponse get(@PathVariable UUID id) {
    return incidents.get(id);
  }
}
