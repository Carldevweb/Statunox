import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe, TranslationKey } from '../../core/i18n.service';
import { LanguageSwitchComponent } from '../../shared/language-switch.component';
import { LogoComponent } from '../../shared/logo.component';

@Component({
  selector: 'app-recovery',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, LanguageSwitchComponent, LogoComponent],
  template: `
    <div class="page">
      <header><app-logo /><app-language-switch /></header>
      <main>
        <div class="signal">{{ state() === 'success' ? '✓' : '✦' }}</div>
        <h1>{{ titleKey | t }}</h1>
        @if (state() === 'idle') {
          <p>{{ bodyKey | t }}</p>
          @if (mode !== 'verify') {
            <form [formGroup]="form" (ngSubmit)="submit()">
              @if (mode === 'forgot') {
                <label><span>{{ 'email' | t }}</span><input type="email" formControlName="email" autocomplete="email"></label>
              } @else {
                <label><span>{{ 'password' | t }}</span><input type="password" formControlName="password" autocomplete="new-password"><small>{{ 'passwordHint' | t }}</small></label>
              }
              <button type="submit">{{ actionKey | t }} →</button>
            </form>
          }
        } @else {
          <p [class.error]="state() === 'error'">{{ (state() === 'error' ? 'invalidToken' : successKey) | t }}</p>
        }
        <a class="back" routerLink="/login">← {{ 'backLogin' | t }}</a>
      </main>
    </div>
  `,
  styleUrl: './recovery.component.scss'
})
export class RecoveryComponent {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  readonly mode = this.route.snapshot.data['mode'] as 'forgot' | 'reset' | 'verify';
  readonly state = signal<'idle' | 'success' | 'error'>('idle');
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(12)]]
  });
  constructor() {
    if (this.mode === 'verify') this.verify();
  }
  get titleKey(): TranslationKey {
    return this.mode === 'forgot' ? 'forgotTitle' : this.mode === 'reset' ? 'resetTitle' : 'verifyTitle';
  }
  get bodyKey(): TranslationKey { return this.mode === 'forgot' ? 'forgotBody' : 'resetBody'; }
  get actionKey(): TranslationKey { return this.mode === 'forgot' ? 'forgotAction' : 'resetAction'; }
  get successKey(): TranslationKey {
    return this.mode === 'forgot' ? 'emailSent' : this.mode === 'reset' ? 'resetSuccess' : 'verifySuccess';
  }
  submit(): void {
    const relevantInvalid = this.mode === 'forgot' ? this.form.controls.email.invalid : this.form.controls.password.invalid;
    if (relevantInvalid) { this.form.markAllAsTouched(); return; }
    const token = this.route.snapshot.queryParamMap.get('token') ?? '';
    const request = this.mode === 'forgot'
      ? this.http.post('/api/auth/forgot-password', { email: this.form.controls.email.value })
      : this.http.post('/api/auth/reset-password', { token, password: this.form.controls.password.value });
    request.subscribe({ next: () => this.state.set('success'), error: () => this.state.set('error') });
  }
  private verify(): void {
    const token = this.route.snapshot.queryParamMap.get('token') ?? '';
    this.http.post('/api/auth/verify-email', { token }).subscribe({
      next: () => this.state.set('success'), error: () => this.state.set('error')
    });
  }
}
