import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth.service';
import { TranslatePipe } from '../../core/i18n.service';
import { Language } from '../../core/models';

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent {
  readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  readonly saving = signal(false);
  readonly form = this.fb.nonNullable.group({
    displayName: [
      this.auth.user()?.displayName ?? '',
      [Validators.required, Validators.maxLength(80)],
    ],
    language: [(this.auth.user()?.language ?? 'FR') as Language, Validators.required],
    timezone: [this.auth.user()?.timezone ?? 'Europe/Paris', Validators.required],
    emailNotificationsEnabled: [this.auth.user()?.emailNotificationsEnabled ?? true],
  });
  save(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.auth.updateSettings(this.form.getRawValue()).subscribe({
      next: () => this.saving.set(false),
      error: () => this.saving.set(false),
    });
  }
}
