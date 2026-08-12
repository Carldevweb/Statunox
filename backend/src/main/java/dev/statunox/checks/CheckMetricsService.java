package dev.statunox.checks;

import dev.statunox.common.api.ApiException;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CheckMetricsService {
    private final CheckResultRepository checks;

    public CheckMetricsService(CheckResultRepository checks) {
        this.checks = checks;
    }

    @Transactional(readOnly = true)
    public MetricsResponse forMonitor(UUID monitorId, String requestedPeriod) {
        Period period = Period.parse(requestedPeriod);
        Instant to = Instant.now();
        Instant from = to.minus(period.duration);
        return aggregate(period, from, to, checks.findForMonitorSince(monitorId, from));
    }

    @Transactional(readOnly = true)
    public MetricsResponse forUser(UUID userId, String requestedPeriod) {
        Period period = Period.parse(requestedPeriod);
        Instant to = Instant.now();
        Instant from = to.minus(period.duration);
        return aggregate(period, from, to, checks.findForUserSince(userId, from));
    }

    public double availability(UUID monitorId, Duration duration) {
        Instant since = Instant.now().minus(duration);
        long total = checks.countExecuted(monitorId, since);
        if (total == 0) return 0;
        long successful = checks.countSuccessful(monitorId, since);
        return round(successful * 100.0 / total);
    }

    private static MetricsResponse aggregate(Period period, Instant from, Instant to, List<CheckResult> results) {
        Map<Long, Bucket> buckets = new LinkedHashMap<>();
        long totalResponseTime = 0;
        long responseCount = 0;
        long successful = 0;
        for (CheckResult result : results) {
            long key = result.getCheckedAt().getEpochSecond() / period.bucketSeconds * period.bucketSeconds;
            Bucket bucket = buckets.computeIfAbsent(key, ignored -> new Bucket());
            bucket.total++;
            if (result.isAvailable()) {
                successful++;
                bucket.successful++;
            }
            if (result.getResponseTimeMs() != null) {
                totalResponseTime += result.getResponseTimeMs();
                responseCount++;
                bucket.responseTotal += result.getResponseTimeMs();
                bucket.responseCount++;
            }
        }
        List<MetricPoint> points = new ArrayList<>(buckets.size());
        buckets.forEach((timestamp, bucket) -> points.add(new MetricPoint(
            Instant.ofEpochSecond(timestamp),
            bucket.responseCount == 0 ? null : Math.round((double) bucket.responseTotal / bucket.responseCount),
            round(bucket.successful * 100.0 / bucket.total),
            bucket.total
        )));
        long total = results.size();
        return new MetricsResponse(period.value, from, to,
            total == 0 ? 0 : round(successful * 100.0 / total),
            responseCount == 0 ? 0 : Math.round((double) totalResponseTime / responseCount),
            total, successful, points);
    }

    private static double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private enum Period {
        DAY("24h", Duration.ofHours(24), 15 * 60L),
        WEEK("7d", Duration.ofDays(7), 60 * 60L),
        MONTH("30d", Duration.ofDays(30), 6 * 60 * 60L);

        private final String value;
        private final Duration duration;
        private final long bucketSeconds;

        Period(String value, Duration duration, long bucketSeconds) {
            this.value = value;
            this.duration = duration;
            this.bucketSeconds = bucketSeconds;
        }

        static Period parse(String value) {
            String normalized = value == null ? "24h" : value.toLowerCase(Locale.ROOT);
            for (Period period : values()) {
                if (period.value.equals(normalized)) return period;
            }
            throw ApiException.badRequest("METRICS_PERIOD_INVALID");
        }
    }

    private static final class Bucket {
        private int total;
        private int successful;
        private long responseTotal;
        private int responseCount;
    }

    public record MetricPoint(Instant timestamp, Long averageResponseMs, double availability, int totalChecks) {}

    public record MetricsResponse(String period, Instant from, Instant to, double availability,
                                  long averageResponseMs, long totalChecks, long successfulChecks,
                                  List<MetricPoint> points) {}
}
