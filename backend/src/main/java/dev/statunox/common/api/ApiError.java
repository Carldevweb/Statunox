package dev.statunox.common.api;

import java.time.Instant;
import java.util.Map;

public record ApiError(Instant timestamp, int status, String code, Map<String, String> fields) {}
