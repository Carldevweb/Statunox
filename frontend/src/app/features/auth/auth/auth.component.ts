import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslationKey } from '../../../core/i18n.service';
import { AuthService } from '../../../core/auth.service';
import { I18nService } from '../../../core/i18n.service';
import { LanguageSwitchComponent } from '../../../shared/language-switch.component';
import { LogoComponent } from '../../../shared/logo.component';

@Component({
  selector: 'app-auth',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, LanguageSwitchComponent, LogoComponent],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.scss',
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
    password: ['', [Validators.required, Validators.minLength(this.registerMode ? 12 : 1)]],
  });
  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('formError');
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    const { displayName, email, password } = this.form.getRawValue();
    const request = this.registerMode
      ? this.auth.register(displayName, email, password, this.i18n.language())
      : this.auth.login(email, password);
    request.subscribe({
      next: () => void this.router.navigate(['/app/dashboard']),
      error: (response: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(this.i18n.apiErrorKey(response.error?.code));
      },
    });
  }
}
