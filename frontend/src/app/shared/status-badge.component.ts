import { Component, Input } from '@angular/core';
import { MonitorStatus } from '../core/models';
import { TranslatePipe, TranslationKey } from '../core/i18n.service';

@Component({
  selector: 'app-status-badge',
  imports: [TranslatePipe],
  template: `<span class="badge" [class]="status.toLowerCase()"><i></i>{{ label | t }}</span>`,
  styles: [`
    .badge { display:inline-flex; align-items:center; gap:8px; height:34px; padding:0 12px; border:1px solid currentColor; border-radius:999px; font-size:11px; font-weight:750; white-space:nowrap; background:color-mix(in srgb,currentColor 8%,transparent); }
    i { width:8px; height:8px; border-radius:50%; background:currentColor; box-shadow:0 0 10px currentColor; }
    .operational { color:var(--success); } .degraded { color:var(--warning); }
    .down { color:var(--danger); } .paused { color:var(--muted); }
  `]
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: MonitorStatus;
  get label(): TranslationKey {
    return ({ OPERATIONAL: 'operational', DEGRADED: 'degraded', DOWN: 'down', PAUSED: 'paused' } as const)[this.status];
  }
}

