export type Language = 'FR' | 'EN';
export type MonitorStatus = 'OPERATIONAL' | 'DEGRADED' | 'DOWN' | 'PAUSED';

export interface ApiError {
  timestamp: string;
  status: number;
  code: string;
  fields: Record<string, string>;
}

export interface User {
  id: string;
  displayName: string;
  email: string;
  language: Language;
  timezone: string;
  emailNotificationsEnabled: boolean;
  emailVerified: boolean;
}

export interface Monitor {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  frequencyMinutes: number;
  expectedStatus: number;
  degradedThresholdMs: number;
  status: MonitorStatus;
  lastHttpStatus?: number;
  lastResponseTimeMs?: number;
  lastCheckedAt?: string;
  createdAt: string;
  availability30d: number;
}

export interface CheckHistoryItem {
  id: string;
  checkedAt: string;
  available: boolean;
  httpStatus?: number;
  responseTimeMs?: number;
  errorCode?: string;
}

export interface MetricPoint {
  timestamp: string;
  averageResponseMs?: number;
  availability: number;
  totalChecks: number;
}

export interface Metrics {
  period: '24h' | '7d' | '30d';
  from: string;
  to: string;
  availability: number;
  averageResponseMs: number;
  totalChecks: number;
  successfulChecks: number;
  points: MetricPoint[];
}

export interface Incident {
  id: string;
  monitorId: string;
  monitorName: string;
  status: 'OPEN' | 'RESOLVED';
  causeCode: string;
  expectedStatus: number;
  receivedStatus?: number;
  startedAt: string;
  resolvedAt?: string;
  durationSeconds: number;
}

export interface DashboardSummary {
  total: number;
  operational: number;
  degraded: number;
  down: number;
  openIncidents: number;
  availability30d: number;
  averageResponseMs: number;
  recentIncidents: Incident[];
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
}
