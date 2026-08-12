import { Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EMPTY, finalize, forkJoin } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { DashboardSummary, Metrics, Monitor } from '../../core/models';
import { TranslatePipe } from '../../core/i18n.service';
import { ResponseChartComponent } from '../../shared/response-chart.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

const emptySummary: DashboardSummary = {
  total: 0, operational: 0, degraded: 0, down: 0, openIncidents: 0,
  availability30d: 0, averageResponseMs: 0, recentIncidents: []
};
const emptyMetrics: Metrics = {
  period: '24h', from: '', to: '', availability: 0, averageResponseMs: 0,
  totalChecks: 0, successfulChecks: 0, points: []
};

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, TranslatePipe, ResponseChartComponent, StatusBadgeComponent],
  template: `
    <div class="page">
      <div class="page-head">
        <div><h1>{{ 'hello' | t }}, {{ firstName }} <span>↗</span></h1><p>{{ 'dashboardSubtitle' | t }}</p></div>
        <a class="button primary" routerLink="/app/monitors/new"><span>＋</span>{{ 'addMonitor' | t }}</a>
      </div>
      @if (error()) {
        <section class="state error-state" role="alert">
          <div>!</div><h2>{{ 'serviceUnavailable' | t }}</h2><p>{{ 'serviceUnavailableBody' | t }}</p>
          <button type="button" (click)="load()">{{ 'retry' | t }}</button>
        </section>
      } @else if (loading()) {
        <section class="state">{{ 'loading' | t }}</section>
      } @else {
        <section class="kpi-grid">
          <article><div class="kpi-icon primary">◉</div><div><strong>{{ summary().total }}</strong><span>{{ 'totalMonitors' | t }}</span></div></article>
          <article><div class="kpi-icon success">✓</div><div><strong>{{ summary().operational }}</strong><span>{{ 'operational' | t }}</span></div></article>
          <article><div class="kpi-icon warning">~</div><div><strong>{{ summary().degraded }}</strong><span>{{ 'degraded' | t }}</span></div></article>
          <article><div class="kpi-icon danger">!</div><div><strong>{{ summary().openIncidents }}</strong><span>{{ 'openIncidents' | t }}</span></div></article>
        </section>
        <section class="dashboard-grid">
          <article class="panel chart-panel">
            <div class="panel-head">
              <div><h2>{{ 'responseEvolution' | t }}</h2><p>{{ metrics().averageResponseMs }} ms · {{ 'averageResponse' | t }}</p></div>
              <div class="period">
                @for (option of periods; track option.value) {
                  <button type="button" [class.active]="period() === option.value" (click)="selectPeriod(option.value)">
                    {{ option.key | t }}
                  </button>
                }
              </div>
            </div>
            <app-response-chart [points]="metrics().points" [period]="period()" />
          </article>
          <article class="panel uptime-panel">
            <div class="panel-head"><h2>{{ 'availabilityPeriod' | t }}</h2><span class="live"><i></i>{{ 'live' | t }}</span></div>
            <div class="uptime-value">{{ metrics().availability }}<small>%</small></div>
            <div class="uptime-bar"><i [style.width.%]="metrics().availability"></i></div>
            <div class="uptime-legend">
              <span>{{ metrics().successfulChecks }} {{ 'successfulChecks' | t }}</span>
              <span>{{ metrics().totalChecks }} {{ 'checks' | t }}</span>
            </div>
            <div class="pulse-grid">
              @for (cell of pulseCells; track $index) {
                <i [class.warn]="cell > 0 && cell < 100" [class.bad]="cell === 0" [class.empty]="cell < 0"></i>
              }
            </div>
          </article>
        </section>
        <section class="panel monitors-panel">
          <div class="panel-head"><div><h2>{{ 'recentMonitors' | t }}</h2><p>{{ monitors().length }} {{ 'totalMonitors' | t }}</p></div><a routerLink="/app/monitors">{{ 'viewAll' | t }} →</a></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>{{ 'monitor' | t }}</th><th>{{ 'status' | t }}</th><th>{{ 'response' | t }}</th><th>{{ 'availability' | t }}</th><th>{{ 'lastCheck' | t }}</th><th></th></tr></thead>
              <tbody>
                @for (monitor of monitors().slice(0, 4); track monitor.id) {
                  <tr>
                    <td><a class="monitor-name" [routerLink]="['/app/monitors', monitor.id]"><span>{{ monitor.name.charAt(0) }}</span><div><strong>{{ monitor.name }}</strong><small>{{ monitor.url }}</small></div></a></td>
                    <td><app-status-badge [status]="monitor.status" /></td>
                    <td><b>{{ monitor.lastResponseTimeMs ?? '—' }}{{ monitor.lastResponseTimeMs ? ' ms' : '' }}</b></td>
                    <td><b>{{ monitor.availability30d }}%</b></td>
                    <td>{{ monitor.lastCheckedAt ? ('justNow' | t) : '—' }}</td>
                    <td><a class="row-action" [routerLink]="['/app/monitors', monitor.id, 'edit']">•••</a></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }
    </div>
  `,
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  readonly summary = signal<DashboardSummary>(emptySummary);
  readonly metrics = signal<Metrics>(emptyMetrics);
  readonly monitors = signal<Monitor[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly period = signal<Metrics['period']>('24h');
  readonly periods = [
    { value: '24h' as const, key: 'last24h' as const },
    { value: '7d' as const, key: 'last7d' as const },
    { value: '30d' as const, key: 'last30d' as const }
  ];

  constructor() {
    this.load();
    const events = new EventSource('/api/dashboard/events', { withCredentials: true });
    events.addEventListener('monitor-updated', () => this.load(false));
    this.destroyRef.onDestroy(() => events.close());
  }

  get firstName(): string { return this.auth.user()?.displayName.split(' ')[0] ?? ''; }

  get pulseCells(): number[] {
    const values = this.metrics().points.slice(-42).map(point => point.availability);
    return [...Array(Math.max(0, 42 - values.length)).fill(-1), ...values];
  }

  load(showLoader = true): void {
    if (showLoader) this.loading.set(true);
    this.error.set(false);
    forkJoin({
      summary: this.api.dashboard(),
      monitors: this.api.monitors(),
      metrics: this.api.dashboardMetrics(this.period())
    }).pipe(
      takeUntilDestroyed(this.destroyRef),
      catchError(() => {
        this.error.set(true);
        return EMPTY;
      }),
      finalize(() => this.loading.set(false))
    ).subscribe(data => {
      this.summary.set(data.summary);
      this.monitors.set(data.monitors.content);
      this.metrics.set(data.metrics);
    });
  }

  selectPeriod(period: Metrics['period']): void {
    if (period === this.period()) return;
    this.period.set(period);
    this.load();
  }
}
