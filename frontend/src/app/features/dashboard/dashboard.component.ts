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
  total: 0,
  operational: 0,
  degraded: 0,
  down: 0,
  openIncidents: 0,
  availability30d: 0,
  averageResponseMs: 0,
  recentIncidents: [],
};
const emptyMetrics: Metrics = {
  period: '24h',
  from: '',
  to: '',
  availability: 0,
  averageResponseMs: 0,
  totalChecks: 0,
  successfulChecks: 0,
  points: [],
};

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, TranslatePipe, ResponseChartComponent, StatusBadgeComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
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
    { value: '30d' as const, key: 'last30d' as const },
  ];

  constructor() {
    this.load();
    const events = new EventSource('/api/dashboard/events', { withCredentials: true });
    events.addEventListener('monitor-updated', () => this.load(false));
    this.destroyRef.onDestroy(() => events.close());
  }

  get firstName(): string {
    return this.auth.user()?.displayName.split(' ')[0] ?? '';
  }

  get pulseCells(): number[] {
    const values = this.metrics()
      .points.slice(-42)
      .map((point) => point.availability);
    return [...Array(Math.max(0, 42 - values.length)).fill(-1), ...values];
  }

  load(showLoader = true): void {
    if (showLoader) this.loading.set(true);
    this.error.set(false);
    forkJoin({
      summary: this.api.dashboard(),
      monitors: this.api.monitors(),
      metrics: this.api.dashboardMetrics(this.period()),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => {
          this.error.set(true);
          return EMPTY;
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((data) => {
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
