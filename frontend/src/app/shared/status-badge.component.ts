import { Component, Input } from '@angular/core';
import { MonitorStatus } from '../core/models';
import { TranslatePipe, TranslationKey } from '../core/i18n.service';

@Component({
  selector: 'app-status-badge',
  imports: [TranslatePipe],
  template: `<span class="badge" [class]="status.toLowerCase()"><i></i>{{ label | t }}</span>`,
  styleUrl: './status-badge.component.scss'
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: MonitorStatus;
  get label(): TranslationKey {
    return ({ OPERATIONAL: 'operational', DEGRADED: 'degraded', DOWN: 'down', PAUSED: 'paused' } as const)[this.status];
  }
}
