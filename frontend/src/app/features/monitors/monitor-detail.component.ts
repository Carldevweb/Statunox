import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, catchError, finalize, forkJoin } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../core/api.service';
import { CheckHistoryItem, Metrics, Monitor } from '../../core/models';
import { I18nService, TranslatePipe } from '../../core/i18n.service';
import { ResponseChartComponent } from '../../shared/response-chart.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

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
  selector: 'app-monitor-detail',
  imports: [RouterLink, TranslatePipe, ResponseChartComponent, StatusBadgeComponent],
  templateUrl: './monitor-detail.component.html',
  styleUrl: './monitor-detail.component.scss',
})
export class MonitorDetailComponent {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly i18n = inject(I18nService);
  private readonly id = this.route.snapshot.paramMap.get('id')!;
  readonly monitor = signal<Monitor | null>(null);
  readonly metrics = signal<Metrics>(emptyMetrics);
  readonly checks = signal<CheckHistoryItem[]>([]);
  readonly loading = signal(true);
  readonly checking = signal(false);
  readonly error = signal(false);
  readonly actionError = signal(false);
  readonly period = signal<Metrics['period']>('24h');
  readonly periods = [
    { value: '24h' as const, key: 'last24h' as const },
    { value: '7d' as const, key: 'last7d' as const },
    { value: '30d' as const, key: 'last30d' as const },
  ];

  constructor() {
    this.load();
  }

  load(showLoader = true): void {
    if (showLoader) this.loading.set(true);
    this.error.set(false);
    forkJoin({
      monitor: this.api.monitor(this.id),
      metrics: this.api.monitorMetrics(this.id, this.period()),
      checks: this.api.monitorChecks(this.id),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => {
          this.error.set(true);
          return EMPTY;
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((result) => {
        this.monitor.set(result.monitor);
        this.metrics.set(result.metrics);
        this.checks.set(result.checks.content);
      });
  }

  selectPeriod(period: Metrics['period']): void {
    if (period === this.period()) return;
    this.period.set(period);
    this.load();
  }

  runNow(): void {
    this.checking.set(true);
    this.actionError.set(false);
    this.api
      .runMonitorCheck(this.id)
      .pipe(finalize(() => this.checking.set(false)))
      .subscribe({
        next: (monitor) => {
          this.monitor.set(monitor);
          this.load(false);
        },
        error: () => this.actionError.set(true),
      });
  }

  formatDate(value: string): string {
    return new Intl.DateTimeFormat(this.i18n.language() === 'FR' ? 'fr-FR' : 'en-US', {
      dateStyle: 'medium',
      timeStyle: 'medium',
    }).format(new Date(value));
  }
}
