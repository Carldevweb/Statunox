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
  styles: [`
    .page { min-height:100vh; background:radial-gradient(circle,rgba(110,139,255,.11),transparent 30%),var(--background); }
    header { width:min(1100px,calc(100% - 36px)); height:88px; margin:auto; display:flex; align-items:center; justify-content:space-between; }
    main { width:min(430px,calc(100% - 32px)); margin:11vh auto 0; padding:34px; border:1px solid var(--border); border-radius:18px; background:var(--surface); box-shadow:var(--shadow); text-align:center; }
    .signal { width:52px; height:52px; margin:auto; display:grid; place-items:center; border-radius:15px; color:var(--signal); background:rgba(56,217,197,.1); font-size:23px; }
    h1 { margin:20px 0 8px; font-size:23px; } p { margin:0 0 24px; color:var(--muted); font-size:12px; line-height:1.6; }.error { color:var(--danger); }
    form { display:grid; gap:18px; text-align:left; } label { display:grid; gap:8px; } label span { font-size:11px; font-weight:650; } input { width:100%; height:52px; padding:0 14px; border:1px solid var(--border); border-radius:10px; outline:0; color:var(--text); background:var(--background); } input:focus { border:2px solid var(--primary); } small { color:var(--muted); font-size:10px; }
    button { height:50px; border:0; border-radius:10px; color:var(--text); background:var(--primary); font-weight:700; cursor:pointer; }.back { margin-top:22px; display:inline-block; color:var(--muted); font-size:11px; text-decoration:none; }
    @media(max-width:480px) { main { padding:28px 18px; } }
  `]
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
