package dev.statunox.incidents;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Instant;
import org.junit.jupiter.api.Test;

class IncidentTest {
    @Test
    void calculatesResolvedDuration() {
        Incident incident = new Incident();
        incident.setStartedAt(Instant.parse("2026-07-27T08:00:00Z"));
        incident.setResolvedAt(Instant.parse("2026-07-27T08:02:30Z"));
        assertEquals(150, incident.durationSeconds());
    }
}
