package dev.statunox.incidents.domain;

import dev.statunox.common.model.BaseEntity;
import dev.statunox.monitors.domain.Monitor;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Duration;
import java.time.Instant;

@Entity
@Table(name = "incidents")
public class Incident extends BaseEntity {
  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "monitor_id", nullable = false)
  private Monitor monitor;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 16)
  private IncidentStatus status = IncidentStatus.OPEN;

  @Column(nullable = false, length = 500)
  private String cause;

  @Column(name = "expected_status", nullable = false)
  private int expectedStatus;

  @Column(name = "received_status")
  private Integer receivedStatus;

  @Column(name = "started_at", nullable = false)
  private Instant startedAt;

  @Column(name = "resolved_at")
  private Instant resolvedAt;

  public long durationSeconds() {
    return Duration.between(startedAt, resolvedAt == null ? Instant.now() : resolvedAt).toSeconds();
  }

  public Monitor getMonitor() {
    return monitor;
  }

  public void setMonitor(Monitor monitor) {
    this.monitor = monitor;
  }

  public IncidentStatus getStatus() {
    return status;
  }

  public void setStatus(IncidentStatus status) {
    this.status = status;
  }

  public String getCause() {
    return cause;
  }

  public void setCause(String cause) {
    this.cause = cause;
  }

  public int getExpectedStatus() {
    return expectedStatus;
  }

  public void setExpectedStatus(int expectedStatus) {
    this.expectedStatus = expectedStatus;
  }

  public Integer getReceivedStatus() {
    return receivedStatus;
  }

  public void setReceivedStatus(Integer receivedStatus) {
    this.receivedStatus = receivedStatus;
  }

  public Instant getStartedAt() {
    return startedAt;
  }

  public void setStartedAt(Instant startedAt) {
    this.startedAt = startedAt;
  }

  public Instant getResolvedAt() {
    return resolvedAt;
  }

  public void setResolvedAt(Instant resolvedAt) {
    this.resolvedAt = resolvedAt;
  }
}
