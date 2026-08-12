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
  templateUrl: './monitors.component.html',
  styleUrl: './monitors.component.scss',
})
export class MonitorsComponent {
  private readonly api = inject(ApiService);
  readonly monitors = signal<Monitor[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  query = '';
  constructor() {
    this.load();
  }
  load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.api
      .monitors()
      .pipe(
        catchError(() => {
          this.error.set(true);
          return EMPTY;
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((page) => this.monitors.set(page.content));
  }
  get filtered(): Monitor[] {
    const value = this.query.trim().toLowerCase();
    return value
      ? this.monitors().filter((m) => `${m.name} ${m.url}`.toLowerCase().includes(value))
      : this.monitors();
  }
}
