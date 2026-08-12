package dev.statunox.config;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.jdbc.core.JdbcTemplate;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

@SpringBootTest(properties = "statunox.scheduling.enabled=false")
@Testcontainers(disabledWithoutDocker = true)
class DatabaseMigrationIntegrationTest {
  @Container @ServiceConnection
  static final PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17-alpine");

  @Autowired JdbcTemplate jdbc;

  @Test
  void flywayCreatesTheExpectedTablesAndIndexes() {
    Integer tables =
        jdbc.queryForObject(
            """
            select count(*) from information_schema.tables
            where table_schema = 'public'
              and table_name in ('app_users', 'monitors', 'check_results', 'incidents',
                                 'notification_logs', 'account_tokens', 'refresh_sessions')
            """,
            Integer.class);
    assertThat(tables).isEqualTo(7);

    Integer uniqueOpenIncidentIndex =
        jdbc.queryForObject(
            """
            select count(*) from pg_indexes
            where schemaname = 'public' and indexname = 'uq_open_incident_per_monitor'
            """,
            Integer.class);
    assertThat(uniqueOpenIncidentIndex).isEqualTo(1);
  }
}
