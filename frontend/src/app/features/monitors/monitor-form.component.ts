import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService, MonitorInput } from '../../core/api.service';
import { I18nService, TranslatePipe, TranslationKey } from '../../core/i18n.service';

@Component({
  selector: 'app-monitor-form',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe],
  template: `
    <div class="page">
      <div class="page-head"><a routerLink="/app/monitors">←</a><div><h1>{{ (monitorId ? 'editMonitor' : 'newMonitor') | t }}</h1><p>{{ 'monitorsSubtitle' | t }}</p></div></div>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <section class="panel fields">
          <label><span>{{ 'monitorName' | t }}</span><input formControlName="name"></label>
          <label class="wide"><span>{{ 'url' | t }}</span><input formControlName="url" type="url" placeholder="https://example.com/health"></label>
          <label><span>{{ 'frequency' | t }}</span><select formControlName="frequencyMinutes"><option [ngValue]="5">5 min</option><option [ngValue]="15">15 min</option><option [ngValue]="30">30 min</option><option [ngValue]="60">60 min</option></select></label>
          <label><span>{{ 'expectedCode' | t }}</span><input formControlName="expectedStatus" type="number" min="100" max="599"></label>
          <label><span>{{ 'degradedThreshold' | t }}</span><div class="unit"><input formControlName="degradedThresholdMs" type="number" min="100"><b>ms</b></div></label>
          <div class="toggle-row wide"><div><strong>{{ 'monitoringEnabled' | t }}</strong><p>{{ 'enabledBody' | t }}</p></div><label class="toggle"><input formControlName="enabled" type="checkbox"><span></span></label></div>
        </section>
        @if (error(); as errorKey) { <div class="error" role="alert">{{ errorKey | t }}</div> }
        <div class="form-actions"><a class="button secondary" routerLink="/app/monitors">{{ 'cancel' | t }}</a><button class="button primary" type="submit" [disabled]="saving()">{{ (saving() ? 'saving' : 'saveMonitor') | t }}</button></div>
      </form>
    </div>
  `,
  styleUrl: './monitor-form.component.scss'
})
export class MonitorFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  readonly saving = signal(false);
  readonly error = signal<TranslationKey | null>(null);
  readonly monitorId = this.route.snapshot.paramMap.get('id');
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    url: ['https://', [Validators.required, Validators.pattern(/^https?:\/\/.+/i)]],
    frequencyMinutes: [5, Validators.required],
    expectedStatus: [200, [Validators.required, Validators.min(100), Validators.max(599)]],
    degradedThresholdMs: [1000, [Validators.required, Validators.min(100), Validators.max(60000)]],
    enabled: [true]
  });
  constructor() {
    if (this.monitorId) this.api.monitor(this.monitorId).subscribe(monitor => this.form.patchValue(monitor));
  }
  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); this.error.set('formError'); return; }
    this.saving.set(true); this.error.set(null);
    const value = this.form.getRawValue() as MonitorInput;
    const request = this.monitorId ? this.api.updateMonitor(this.monitorId, value) : this.api.createMonitor(value);
    request.subscribe({
      next: () => void this.router.navigate(['/app/monitors']),
      error: (response: HttpErrorResponse) => {
        this.saving.set(false);
        this.error.set(this.i18n.apiErrorKey(response.error?.code));
      }
    });
  }
}
