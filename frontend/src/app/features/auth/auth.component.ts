import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslationKey } from '../../core/i18n.service';
import { AuthService } from '../../core/auth.service';
import { I18nService } from '../../core/i18n.service';
import { LanguageSwitchComponent } from '../../shared/language-switch.component';
import { LogoComponent } from '../../shared/logo.component';

@Component({
  selector: 'app-auth',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, LanguageSwitchComponent, LogoComponent],
  template: `
    <div class="auth-page">
      <header><app-logo /><app-language-switch /></header>
      <main>
        <section class="auth-copy">
          <span class="pulse"></span>
          <h1>{{ (registerMode ? 'registerTitle' : 'loginTitle') | t }}</h1>
          <p>{{ (registerMode ? 'registerBody' : 'loginBody') | t }}</p>
        </section>
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          @if (registerMode) {
            <label><span>{{ 'name' | t }}</span><input formControlName="displayName" autocomplete="name" [placeholder]="'namePlaceholder' | t"></label>
          }
          <label><span>{{ 'email' | t }}</span><input type="email" formControlName="email" autocomplete="email" placeholder="you@example.com"></label>
          <label><span>{{ 'password' | t }}</span><input type="password" formControlName="password" [autocomplete]="registerMode ? 'new-password' : 'current-password'"><small>{{ 'passwordHint' | t }}</small></label>
          @if (error(); as errorKey) { <div class="error" role="alert">! {{ errorKey | t }}</div> }
          @if (!registerMode) { <a class="forgot" routerLink="/forgot-password">{{ 'forgotPassword' | t }}</a> }
          <button class="submit" type="submit" [disabled]="loading()">
            {{ (loading() ? (registerMode ? 'registering' : 'loggingIn') : (registerMode ? 'registerAction' : 'loginAction')) | t }}
            @if (!loading()) { <span>→</span> }
          </button>
          <div class="alternate">
            {{ (registerMode ? 'hasAccount' : 'noAccount') | t }}
            <a [routerLink]="registerMode ? '/login' : '/register'">{{ (registerMode ? 'loginAction' : 'createAccount') | t }}</a>
          </div>
        </form>
      </main>
    </div>
  `,
  styleUrl: './auth.component.scss'
})
export class AuthComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly i18n = inject(I18nService);
  readonly loading = signal(false);
  readonly error = signal<TranslationKey | null>(null);
  readonly registerMode = this.route.snapshot.data['mode'] === 'register';
  readonly form = this.fb.nonNullable.group({
    displayName: ['', this.registerMode ? [Validators.required, Validators.maxLength(80)] : []],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(this.registerMode ? 12 : 1)]]
  });
  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); this.error.set('formError'); return; }
    this.loading.set(true); this.error.set(null);
    const { displayName, email, password } = this.form.getRawValue();
    const request = this.registerMode
      ? this.auth.register(displayName, email, password, this.i18n.language())
      : this.auth.login(email, password);
    request.subscribe({
      next: () => void this.router.navigate(['/app/dashboard']),
      error: (response: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(this.i18n.apiErrorKey(response.error?.code));
      }
    });
  }
}
