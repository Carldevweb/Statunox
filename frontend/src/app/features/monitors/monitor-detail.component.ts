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
  period: '24h', from: '', to: '', availability: 0, averageResponseMs: 0,
  totalChecks: 0, successfulChecks: 0, points: []
};

@Component({
  selector: 'app-monitor-detail',
  imports: [RouterLink, TranslatePipe, ResponseChartComponent, StatusBadgeComponent],
  template: `
    <div class="page">
      @if (error()) {
        <section class="state" role="alert">
          <div>!</div><h1>{{ 'monitorUnavailable' | t }}</h1><p>{{ 'serviceUnavailableBody' | t }}</p>
          <a class="button secondary" routerLink="/app/monitors">{{ 'backMonitors' | t }}</a>
        </section>
      } @else if (loading() || !monitor()) {
        <section class="state">{{ 'loading' | t }}</section>
      } @else {
        <div class="page-head">
          <div class="identity">
            <a class="back" routerLink="/app/monitors">←</a>
            <div>
              <div class="title-row"><h1>{{ monitor()!.name }}</h1><app-status-badge [status]="monitor()!.status" /></div>
              <a class="url" [href]="monitor()!.url" target="_blank" rel="noopener noreferrer">{{ monitor()!.url }} ↗</a>
            </div>
          </div>
          <div class="actions">
            <a class="button secondary" [routerLink]="['/app/monitors', monitor()!.id, 'edit']">{{ 'editMonitor' | t }}</a>
            <button class="button primary" type="button" [disabled]="checking() || !monitor()!.enabled" (click)="runNow()">
              {{ (checking() ? 'checkingNow' : 'checkNow') | t }}
            </button>
          </div>
        </div>
        @if (actionError()) { <div class="action-error" role="alert">{{ 'checkFailed' | t }}</div> }
        <section class="kpi-grid">
          <article><span>{{ 'availability30d' | t }}</span><strong>{{ monitor()!.availability30d }}%</strong></article>
          <article><span>{{ 'averageResponse' | t }}</span><strong>{{ metrics().averageResponseMs }} ms</strong></article>
          <article><span>{{ 'checks' | t }}</span><strong>{{ metrics().totalChecks }}</strong></article>
          <article><span>{{ 'lastHttpStatus' | t }}</span><strong>{{ monitor()!.lastHttpStatus ?? '—' }}</strong></article>
        </section>
        <section class="panel chart-panel">
          <div class="panel-head">
            <div><h2>{{ 'responseEvolution' | t }}</h2><p>{{ 'realCheckData' | t }}</p></div>
            <div class="period">
              @for (option of periods; track option.value) {
                <button type="button" [class.active]="period() === option.value" (click)="selectPeriod(option.value)">
                  {{ option.key | t }}
                </button>
              }
            </div>
          </div>
          <app-response-chart gradientId="monitor-chart-area" [points]="metrics().points" [period]="period()" />
        </section>
        <section class="panel history">
          <div class="panel-head"><div><h2>{{ 'recentChecks' | t }}</h2><p>{{ 'recentChecksBody' | t }}</p></div></div>
          @if (checks().length === 0) {
            <div class="empty">{{ 'noChecks' | t }}</div>
          } @else {
            <div class="table-wrap">
              <table>
                <thead><tr><th>{{ 'checkedAt' | t }}</th><th>{{ 'status' | t }}</th><th>HTTP</th><th>{{ 'response' | t }}</th><th>{{ 'details' | t }}</th></tr></thead>
                <tbody>
                  @for (check of checks(); track check.id) {
                    <tr>
                      <td>{{ formatDate(check.checkedAt) }}</td>
                      <td><span class="result" [class.failed]="!check.available">{{ (check.available ? 'successful' : 'failed') | t }}</span></td>
                      <td><b>{{ check.httpStatus ?? '—' }}</b></td>
                      <td><b>{{ check.responseTimeMs ?? '—' }}{{ check.responseTimeMs ? ' ms' : '' }}</b></td>
                      <td class="message">{{ check.errorCode ? (i18n.apiErrorKey(check.errorCode, 'CHECK_FAILED') | t) : '—' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </section>
      }
    </div>
  `,
  styleUrl: './monitor-detail.component.scss'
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
    { value: '30d' as const, key: 'last30d' as const }
  ];

  constructor() { this.load(); }

  load(showLoader = true): void {
    if (showLoader) this.loading.set(true);
    this.error.set(false);
    forkJoin({
      monitor: this.api.monitor(this.id),
      metrics: this.api.monitorMetrics(this.id, this.period()),
      checks: this.api.monitorChecks(this.id)
    }).pipe(
      takeUntilDestroyed(this.destroyRef),
      catchError(() => { this.error.set(true); return EMPTY; }),
      finalize(() => this.loading.set(false))
    ).subscribe(result => {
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
    this.api.runMonitorCheck(this.id).pipe(
      finalize(() => this.checking.set(false))
    ).subscribe({
      next: monitor => {
        this.monitor.set(monitor);
        this.load(false);
      },
      error: () => this.actionError.set(true)
    });
  }

  formatDate(value: string): string {
    return new Intl.DateTimeFormat(this.i18n.language() === 'FR' ? 'fr-FR' : 'en-US', {
      dateStyle: 'medium', timeStyle: 'medium'
    }).format(new Date(value));
  }
}
