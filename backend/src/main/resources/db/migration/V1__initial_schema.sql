CREATE TABLE app_users (
    id UUID PRIMARY KEY,
    email VARCHAR(320) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    display_name VARCHAR(80) NOT NULL,
    language VARCHAR(2) NOT NULL DEFAULT 'FR',
    timezone VARCHAR(64) NOT NULL DEFAULT 'Europe/Paris',
    email_notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT ck_users_language CHECK (language IN ('FR', 'EN'))
);

CREATE TABLE monitors (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    url VARCHAR(2048) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    frequency_minutes SMALLINT NOT NULL DEFAULT 5,
    expected_status INTEGER NOT NULL DEFAULT 200,
    degraded_threshold_ms INTEGER NOT NULL DEFAULT 1000,
    current_status VARCHAR(16) NOT NULL DEFAULT 'DEGRADED',
    consecutive_failures INTEGER NOT NULL DEFAULT 0,
    last_http_status INTEGER,
    last_response_time_ms BIGINT,
    last_checked_at TIMESTAMPTZ,
    next_check_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_monitor_frequency CHECK (frequency_minutes IN (5, 15, 30, 60)),
    CONSTRAINT ck_expected_status CHECK (expected_status BETWEEN 100 AND 599),
    CONSTRAINT ck_degraded_threshold CHECK (degraded_threshold_ms BETWEEN 100 AND 60000),
    CONSTRAINT ck_monitor_status CHECK (current_status IN ('OPERATIONAL', 'DEGRADED', 'DOWN', 'PAUSED'))
);
CREATE INDEX idx_monitors_user ON monitors(user_id);
CREATE INDEX idx_monitors_due ON monitors(enabled, next_check_at);

CREATE TABLE check_results (
    id UUID PRIMARY KEY,
    monitor_id UUID NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    checked_at TIMESTAMPTZ NOT NULL,
    available BOOLEAN NOT NULL,
    http_status INTEGER,
    response_time_ms BIGINT,
    error_message VARCHAR(500)
);
CREATE INDEX idx_checks_monitor_date ON check_results(monitor_id, checked_at DESC);

CREATE TABLE incidents (
    id UUID PRIMARY KEY,
    monitor_id UUID NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status VARCHAR(16) NOT NULL DEFAULT 'OPEN',
    cause VARCHAR(500) NOT NULL,
    expected_status INTEGER NOT NULL,
    received_status INTEGER,
    started_at TIMESTAMPTZ NOT NULL,
    resolved_at TIMESTAMPTZ,
    CONSTRAINT ck_incident_status CHECK (status IN ('OPEN', 'RESOLVED'))
);
CREATE INDEX idx_incidents_monitor_date ON incidents(monitor_id, started_at DESC);
CREATE UNIQUE INDEX uq_open_incident_per_monitor ON incidents(monitor_id) WHERE status = 'OPEN';

CREATE TABLE notification_logs (
    id UUID PRIMARY KEY,
    incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    type VARCHAR(16) NOT NULL,
    recipient VARCHAR(320) NOT NULL,
    language VARCHAR(2) NOT NULL,
    status VARCHAR(16) NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    error_message VARCHAR(500),
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_notification_type CHECK (type IN ('INCIDENT', 'RECOVERY')),
    CONSTRAINT ck_notification_status CHECK (status IN ('PENDING', 'SENT', 'FAILED')),
    CONSTRAINT uq_notification_incident_type UNIQUE (incident_id, type)
);
CREATE INDEX idx_notifications_incident ON notification_logs(incident_id);

CREATE TABLE account_tokens (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    type VARCHAR(24) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_account_token_type CHECK (type IN ('EMAIL_VERIFICATION', 'PASSWORD_RESET'))
);
CREATE INDEX idx_account_tokens_user_type ON account_tokens(user_id, type);
