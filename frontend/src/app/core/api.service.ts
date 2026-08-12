import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CheckHistoryItem, DashboardSummary, Incident, Metrics, Monitor, Page } from './models';

export type MonitorInput = Pick<
  Monitor,
  'name' | 'url' | 'enabled' | 'frequencyMinutes' | 'expectedStatus' | 'degradedThresholdMs'
>;

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  dashboard(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>('/api/dashboard/summary');
  }
  dashboardMetrics(period: Metrics['period']): Observable<Metrics> {
    return this.http.get<Metrics>(`/api/dashboard/metrics?period=${period}`);
  }
  monitors(): Observable<Page<Monitor>> {
    return this.http.get<Page<Monitor>>('/api/monitors?size=100');
  }
  monitor(id: string): Observable<Monitor> {
    return this.http.get<Monitor>(`/api/monitors/${id}`);
  }
  createMonitor(value: MonitorInput): Observable<Monitor> {
    return this.http.post<Monitor>('/api/monitors', value);
  }
  updateMonitor(id: string, value: MonitorInput): Observable<Monitor> {
    return this.http.put<Monitor>(`/api/monitors/${id}`, value);
  }
  deleteMonitor(id: string): Observable<void> {
    return this.http.delete<void>(`/api/monitors/${id}`);
  }
  runMonitorCheck(id: string): Observable<Monitor> {
    return this.http.post<Monitor>(`/api/monitors/${id}/checks`, {});
  }
  monitorChecks(id: string, size = 50): Observable<Page<CheckHistoryItem>> {
    return this.http.get<Page<CheckHistoryItem>>(`/api/monitors/${id}/checks?size=${size}`);
  }
  monitorMetrics(id: string, period: Metrics['period']): Observable<Metrics> {
    return this.http.get<Metrics>(`/api/monitors/${id}/metrics?period=${period}`);
  }
  incidents(): Observable<Page<Incident>> {
    return this.http.get<Page<Incident>>('/api/incidents?size=100');
  }
}
