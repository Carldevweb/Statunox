package dev.statunox.checks.domain;

import dev.statunox.common.model.BaseEntity;
import dev.statunox.monitors.domain.Monitor;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "check_results")
public class CheckResult extends BaseEntity {
  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "monitor_id", nullable = false)
  private Monitor monitor;

  @Column(name = "checked_at", nullable = false)
  private Instant checkedAt;

  @Column(nullable = false)
  private boolean available;

  @Column(name = "http_status")
  private Integer httpStatus;

  @Column(name = "response_time_ms")
  private Long responseTimeMs;

  @Column(name = "error_message", length = 500)
  private String errorMessage;

  public Monitor getMonitor() {
    return monitor;
  }

  public void setMonitor(Monitor monitor) {
    this.monitor = monitor;
  }

  public Instant getCheckedAt() {
    return checkedAt;
  }

  public void setCheckedAt(Instant checkedAt) {
    this.checkedAt = checkedAt;
  }

  public boolean isAvailable() {
    return available;
  }

  public void setAvailable(boolean available) {
    this.available = available;
  }

  public Integer getHttpStatus() {
    return httpStatus;
  }

  public void setHttpStatus(Integer httpStatus) {
    this.httpStatus = httpStatus;
  }

  public Long getResponseTimeMs() {
    return responseTimeMs;
  }

  public void setResponseTimeMs(Long responseTimeMs) {
    this.responseTimeMs = responseTimeMs;
  }

  public String getErrorMessage() {
    return errorMessage;
  }

  public void setErrorMessage(String errorMessage) {
    this.errorMessage = errorMessage;
  }
}
