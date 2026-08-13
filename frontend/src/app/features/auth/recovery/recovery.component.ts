import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe, TranslationKey } from '../../../core/i18n.service';
import { LanguageSwitchComponent } from '../../../shared/language-switch.component';
import { LogoComponent } from '../../../shared/logo.component';

@Component({
  selector: 'app-recovery',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, LanguageSwitchComponent, LogoComponent],
  templateUrl: './recovery.component.html',
  styleUrl: './recovery.component.scss',
})
export class RecoveryComponent {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  readonly mode = this.route.snapshot.data['mode'] as 'forgot' | 'reset' | 'verify';
  readonly state = signal<'idle' | 'success' | 'error'>('idle');
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(12)]],
  });
  constructor() {
    if (this.mode === 'verify') this.verify();
  }
  get titleKey(): TranslationKey {
    return this.mode === 'forgot'
      ? 'forgotTitle'
      : this.mode === 'reset'
        ? 'resetTitle'
        : 'verifyTitle';
  }
  get bodyKey(): TranslationKey {
    return this.mode === 'forgot' ? 'forgotBody' : 'resetBody';
  }
  get actionKey(): TranslationKey {
    return this.mode === 'forgot' ? 'forgotAction' : 'resetAction';
  }
  get successKey(): TranslationKey {
    return this.mode === 'forgot'
      ? 'emailSent'
      : this.mode === 'reset'
        ? 'resetSuccess'
        : 'verifySuccess';
  }
  submit(): void {
    const relevantInvalid =
      this.mode === 'forgot'
        ? this.form.controls.email.invalid
        : this.form.controls.password.invalid;
    if (relevantInvalid) {
      this.form.markAllAsTouched();
      return;
    }
    const token = this.route.snapshot.queryParamMap.get('token') ?? '';
    const request =
      this.mode === 'forgot'
        ? this.http.post('/api/auth/forgot-password', { email: this.form.controls.email.value })
        : this.http.post('/api/auth/reset-password', {
            token,
            password: this.form.controls.password.value,
          });
    request.subscribe({
      next: () => this.state.set('success'),
      error: () => this.state.set('error'),
    });
  }
  private verify(): void {
    const token = this.route.snapshot.queryParamMap.get('token') ?? '';
    this.http.post('/api/auth/verify-email', { token }).subscribe({
      next: () => this.state.set('success'),
      error: () => this.state.set('error'),
    });
  }
}
