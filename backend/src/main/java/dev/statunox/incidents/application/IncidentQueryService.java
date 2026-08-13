package dev.statunox.incidents.application;

import dev.statunox.common.api.ApiException;
import dev.statunox.incidents.application.dto.IncidentResponse;
import dev.statunox.incidents.infrastructure.IncidentRepository;
import dev.statunox.security.CurrentUser;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IncidentQueryService {
  private final IncidentRepository incidents;
  private final CurrentUser currentUser;

  public IncidentQueryService(IncidentRepository incidents, CurrentUser currentUser) {
    this.incidents = incidents;
    this.currentUser = currentUser;
  }

  @Transactional(readOnly = true)
  public Page<IncidentResponse> list(int page, int size) {
    var pageable =
        PageRequest.of(
            Math.max(page, 0),
            Math.min(Math.max(size, 1), 100),
            Sort.by(Sort.Direction.DESC, "startedAt"));
    return incidents.findAllByMonitorUserId(currentUser.id(), pageable).map(IncidentResponse::from);
  }

  @Transactional(readOnly = true)
  public IncidentResponse get(UUID id) {
    return incidents
        .findByIdAndMonitorUserId(id, currentUser.id())
        .map(IncidentResponse::from)
        .orElseThrow(() -> ApiException.notFound("INCIDENT_NOT_FOUND"));
  }
}
