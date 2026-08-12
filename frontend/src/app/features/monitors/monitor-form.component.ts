import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService, MonitorInput } from '../../core/api.service';
import { I18nService, TranslatePipe, TranslationKey } from '../../core/i18n.service';

@Component({
  selector: 'app-monitor-form',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe],
  templateUrl: './monitor-form.component.html',
  styleUrl: './monitor-form.component.scss',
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
    enabled: [true],
  });
  constructor() {
    if (this.monitorId)
      this.api.monitor(this.monitorId).subscribe((monitor) => this.form.patchValue(monitor));
  }
  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('formError');
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    const value = this.form.getRawValue() as MonitorInput;
    const request = this.monitorId
      ? this.api.updateMonitor(this.monitorId, value)
      : this.api.createMonitor(value);
    request.subscribe({
      next: () => void this.router.navigate(['/app/monitors']),
      error: (response: HttpErrorResponse) => {
        this.saving.set(false);
        this.error.set(this.i18n.apiErrorKey(response.error?.code));
      },
    });
  }
}
