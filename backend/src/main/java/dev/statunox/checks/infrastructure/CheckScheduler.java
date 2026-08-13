package dev.statunox.checks.infrastructure;

import dev.statunox.checks.application.CheckService;
import dev.statunox.monitors.infrastructure.MonitorRepository;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class CheckScheduler {
  private static final Logger log = LoggerFactory.getLogger(CheckScheduler.class);
  private final MonitorRepository monitors;
  private final CheckService checks;
  private final CheckResultRepository checksRepository;

  public CheckScheduler(
      MonitorRepository monitors, CheckService checks, CheckResultRepository checksRepository) {
    this.monitors = monitors;
    this.checks = checks;
    this.checksRepository = checksRepository;
  }

  @Scheduled(fixedDelay = 30_000)
  void runDueChecks() {
    for (var monitor : monitors.findDue(Instant.now(), PageRequest.of(0, 100))) {
      try {
        checks.execute(monitor);
      } catch (RuntimeException ex) {
        log.error("monitor_check_failed monitor_id={}", monitor.getId(), ex);
      }
    }
  }

  @Scheduled(cron = "0 20 3 * * *")
  @Transactional
  void pruneOldResults() {
    long deleted =
        checksRepository.deleteByCheckedAtBefore(Instant.now().minusSeconds(90L * 24 * 60 * 60));
    if (deleted > 0) log.info("check_retention_deleted count={}", deleted);
  }
}
