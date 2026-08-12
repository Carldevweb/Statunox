import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { EMPTY, catchError, finalize } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Monitor } from '../../core/models';
import { TranslatePipe } from '../../core/i18n.service';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-monitors',
  imports: [FormsModule, RouterLink, TranslatePipe, StatusBadgeComponent],
  template: `
    <div class="page">
      <div class="page-head"><div><h1>{{ 'monitorsTitle' | t }}</h1><p>{{ 'monitorsSubtitle' | t }}</p></div><a class="button" routerLink="/app/monitors/new">＋ {{ 'addMonitor' | t }}</a></div>
      <div class="toolbar"><label><span>⌕</span><input [(ngModel)]="query" [placeholder]="'search' | t"></label><span class="count">{{ filtered.length }} / 20</span></div>
      <section class="panel">
        @if (loading()) { <div class="loading">{{ 'loading' | t }}</div> }
        @else if (error()) {
          <div class="empty error-state"><div>!</div><h2>{{ 'serviceUnavailable' | t }}</h2><p>{{ 'serviceUnavailableBody' | t }}</p><button class="button" type="button" (click)="load()">{{ 'retry' | t }}</button></div>
        }
        @else if (filtered.length === 0) {
          <div class="empty"><div>⌁</div><h2>{{ 'emptyMonitors' | t }}</h2><p>{{ 'emptyMonitorsBody' | t }}</p><a class="button" routerLink="/app/monitors/new">{{ 'addMonitor' | t }}</a></div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>{{ 'monitor' | t }}</th><th>{{ 'status' | t }}</th><th>{{ 'response' | t }}</th><th>{{ 'availability' | t }}</th><th>{{ 'lastCheck' | t }}</th><th></th></tr></thead>
              <tbody>@for (monitor of filtered; track monitor.id) {
                <tr>
                  <td><a class="name" [routerLink]="['/app/monitors', monitor.id]"><span>{{ monitor.name.charAt(0) }}</span><div><strong>{{ monitor.name }}</strong><small>{{ monitor.url }}</small></div></a></td>
                  <td><app-status-badge [status]="monitor.status" /></td>
                  <td><b>{{ monitor.lastResponseTimeMs ?? '—' }}{{ monitor.lastResponseTimeMs ? ' ms' : '' }}</b></td>
                  <td><b>{{ monitor.availability30d }}%</b></td>
                  <td>{{ monitor.lastCheckedAt ? ('justNow' | t) : '—' }}</td>
                  <td><a class="action" [routerLink]="['/app/monitors', monitor.id, 'edit']">•••</a></td>
                </tr>
              }</tbody>
            </table>
          </div>
        }
      </section>
    </div>
  `,
  styleUrl: './monitors.component.scss'
})
export class MonitorsComponent {
  private readonly api = inject(ApiService);
  readonly monitors = signal<Monitor[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  query = '';
  constructor() { this.load(); }
  load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.api.monitors().pipe(
      catchError(() => { this.error.set(true); return EMPTY; }),
      finalize(() => this.loading.set(false))
    ).subscribe(page => this.monitors.set(page.content));
  }
  get filtered(): Monitor[] {
    const value = this.query.trim().toLowerCase();
    return value ? this.monitors().filter(m => `${m.name} ${m.url}`.toLowerCase().includes(value)) : this.monitors();
  }
}
