package dev.statunox.checks.infrastructure;

import dev.statunox.checks.domain.CheckResult;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CheckResultRepository extends JpaRepository<CheckResult, UUID> {
  Page<CheckResult> findAllByMonitorIdOrderByCheckedAtDesc(UUID monitorId, Pageable pageable);

  @Query(
      """
      select c from CheckResult c
      where c.monitor.id = :monitorId and c.checkedAt >= :since
      order by c.checkedAt
      """)
  List<CheckResult> findForMonitorSince(
      @Param("monitorId") UUID monitorId, @Param("since") Instant since);

  @Query(
      """
      select c from CheckResult c
      where c.monitor.user.id = :userId and c.checkedAt >= :since
      order by c.checkedAt
      """)
  List<CheckResult> findForUserSince(@Param("userId") UUID userId, @Param("since") Instant since);

  @Query(
      "select count(c) from CheckResult c where c.monitor.id = :monitorId and c.checkedAt >="
          + " :since")
  long countExecuted(@Param("monitorId") UUID monitorId, @Param("since") Instant since);

  @Query(
      "select count(c) from CheckResult c where c.monitor.id = :monitorId and c.checkedAt >= :since"
          + " and c.available = true")
  long countSuccessful(@Param("monitorId") UUID monitorId, @Param("since") Instant since);

  @Modifying
  long deleteByCheckedAtBefore(Instant cutoff);
}
