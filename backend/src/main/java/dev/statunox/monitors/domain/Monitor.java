package dev.statunox.monitors.domain;

import dev.statunox.common.model.BaseEntity;
import dev.statunox.users.domain.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "monitors")
public class Monitor extends BaseEntity {
  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "user_id", nullable = false)
  private User user;

  @Column(nullable = false, length = 100)
  private String name;

  @Column(nullable = false, length = 2048)
  private String url;

  @Column(nullable = false)
  private boolean enabled = true;

  @Column(name = "frequency_minutes", nullable = false)
  private short frequencyMinutes = 5;

  @Column(name = "expected_status", nullable = false)
  private int expectedStatus = 200;

  @Column(name = "degraded_threshold_ms", nullable = false)
  private int degradedThresholdMs = 1000;

  @Enumerated(EnumType.STRING)
  @Column(name = "current_status", nullable = false, length = 16)
  private MonitorStatus currentStatus = MonitorStatus.DEGRADED;

  @Column(name = "consecutive_failures", nullable = false)
  private int consecutiveFailures;

  @Column(name = "last_http_status")
  private Integer lastHttpStatus;

  @Column(name = "last_response_time_ms")
  private Long lastResponseTimeMs;

  @Column(name = "last_checked_at")
  private Instant lastCheckedAt;

  @Column(name = "next_check_at", nullable = false)
  private Instant nextCheckAt = Instant.now();

  @Column(name = "updated_at", nullable = false)
  private Instant updatedAt = Instant.now();

  @PreUpdate
  void touch() {
    updatedAt = Instant.now();
  }

  public User getUser() {
    return user;
  }

  public void setUser(User user) {
    this.user = user;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public String getUrl() {
    return url;
  }

  public void setUrl(String url) {
    this.url = url;
  }

  public boolean isEnabled() {
    return enabled;
  }

  public void setEnabled(boolean enabled) {
    this.enabled = enabled;
  }

  public short getFrequencyMinutes() {
    return frequencyMinutes;
  }

  public void setFrequencyMinutes(short frequencyMinutes) {
    this.frequencyMinutes = frequencyMinutes;
  }

  public int getExpectedStatus() {
    return expectedStatus;
  }

  public void setExpectedStatus(int expectedStatus) {
    this.expectedStatus = expectedStatus;
  }

  public int getDegradedThresholdMs() {
    return degradedThresholdMs;
  }

  public void setDegradedThresholdMs(int degradedThresholdMs) {
    this.degradedThresholdMs = degradedThresholdMs;
  }

  public MonitorStatus getCurrentStatus() {
    return currentStatus;
  }

  public void setCurrentStatus(MonitorStatus currentStatus) {
    this.currentStatus = currentStatus;
  }

  public int getConsecutiveFailures() {
    return consecutiveFailures;
  }

  public void setConsecutiveFailures(int consecutiveFailures) {
    this.consecutiveFailures = consecutiveFailures;
  }

  public Integer getLastHttpStatus() {
    return lastHttpStatus;
  }

  public void setLastHttpStatus(Integer lastHttpStatus) {
    this.lastHttpStatus = lastHttpStatus;
  }

  public Long getLastResponseTimeMs() {
    return lastResponseTimeMs;
  }

  public void setLastResponseTimeMs(Long lastResponseTimeMs) {
    this.lastResponseTimeMs = lastResponseTimeMs;
  }

  public Instant getLastCheckedAt() {
    return lastCheckedAt;
  }

  public void setLastCheckedAt(Instant lastCheckedAt) {
    this.lastCheckedAt = lastCheckedAt;
  }

  public Instant getNextCheckAt() {
    return nextCheckAt;
  }

  public void setNextCheckAt(Instant nextCheckAt) {
    this.nextCheckAt = nextCheckAt;
  }

  public Instant getUpdatedAt() {
    return updatedAt;
  }
}
