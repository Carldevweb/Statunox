import { Component, inject, signal } from '@angular/core';
import { EMPTY, catchError, finalize } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { I18nService, TranslatePipe } from '../../core/i18n.service';
import { Incident } from '../../core/models';

@Component({
  selector: 'app-incidents',
  imports: [TranslatePipe],
  template: `
    <div class="page">
      <div class="page-head"><div><h1>{{ 'incidentsTitle' | t }}</h1><p>{{ 'incidentsSubtitle' | t }}</p></div><span class="count">{{ incidents().length }}</span></div>
      @if (loading()) {
        <section class="loading">{{ 'loading' | t }}</section>
      } @else if (loadFailed()) {
        <section class="empty error-state">
          <div>!</div>
          <h2>{{ 'serviceUnavailable' | t }}</h2>
          <p>{{ 'serviceUnavailableBody' | t }}</p>
          <button type="button" (click)="load()">{{ 'retry' | t }}</button>
        </section>
      } @else if (incidents().length === 0) {
        <section class="empty"><div>✓</div><h2>{{ 'noIncidents' | t }}</h2><p>{{ 'noIncidentsBody' | t }}</p></section>
      } @else {
        <section class="incidents">
          @for (incident of incidents(); track incident.id) {
            <article [class.resolved]="incident.status === 'RESOLVED'">
              <div class="top"><span class="status"><i></i>{{ (incident.status === 'OPEN' ? 'down' : 'resolved') | t }}</span><time>{{ formatDate(incident.startedAt) }}</time></div>
              <h2>{{ incident.monitorName }}</h2>
              <p>{{ i18n.apiErrorKey(incident.causeCode, 'CHECK_FAILED') | t }}</p>
              <div class="details">
                <div><small>{{ 'expectedCode' | t }}</small><strong>{{ incident.expectedStatus }}</strong></div>
                <div><small>{{ 'response' | t }}</small><strong>{{ incident.receivedStatus ?? '—' }}</strong></div>
                <div><small>{{ 'startedAt' | t }}</small><strong>{{ formatDate(incident.startedAt) }}</strong></div>
                <div><small>{{ 'duration' | t }}</small><strong>{{ duration(incident.durationSeconds) }}</strong></div>
              </div>
            </article>
          }
        </section>
      }
    </div>
  `,
  styleUrl: './incidents.component.scss'
})
export class IncidentsComponent {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);
  readonly incidents = signal<Incident[]>([]);
  readonly loading = signal(true);
  readonly loadFailed = signal(false);

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadFailed.set(false);
    this.api.incidents().pipe(
      catchError(() => {
        this.loadFailed.set(true);
        return EMPTY;
      }),
      finalize(() => this.loading.set(false))
    ).subscribe(page => this.incidents.set(page.content));
  }
  formatDate(value: string): string {
    return new Intl.DateTimeFormat(this.i18n.language() === 'FR' ? 'fr-FR' : 'en-US', {
      dateStyle: 'medium', timeStyle: 'short'
    }).format(new Date(value));
  }
  duration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
  }
}
