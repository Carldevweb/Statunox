package dev.statunox.monitors.application.dto;

import dev.statunox.monitors.domain.MonitorStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.UUID;

public final class MonitorDtos {
  private MonitorDtos() {}

  public record MonitorRequest(
      @NotBlank @Size(max = 100) String name,
      @NotBlank @Size(max = 2048) String url,
      boolean enabled,
      @Min(5) @Max(60) short frequencyMinutes,
      @Min(100) @Max(599) int expectedStatus,
      @Min(100) @Max(60000) int degradedThresholdMs) {}

  public record MonitorResponse(
      UUID id,
      String name,
      String url,
      boolean enabled,
      short frequencyMinutes,
      int expectedStatus,
      int degradedThresholdMs,
      MonitorStatus status,
      Integer lastHttpStatus,
      Long lastResponseTimeMs,
      Instant lastCheckedAt,
      Instant createdAt,
      double availability30d) {}
}
