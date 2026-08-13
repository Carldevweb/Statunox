package dev.statunox.incidents.application.dto;

import dev.statunox.incidents.domain.Incident;
import dev.statunox.incidents.domain.IncidentStatus;
import java.time.Instant;
import java.util.UUID;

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
