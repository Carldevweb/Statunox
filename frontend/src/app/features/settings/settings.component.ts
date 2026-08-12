import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth.service';
import { TranslatePipe } from '../../core/i18n.service';
import { Language } from '../../core/models';

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule, TranslatePipe],
  template: `
    <div class="page">
      <div class="page-head"><h1>{{ 'settingsTitle' | t }}</h1><p>{{ 'settingsSubtitle' | t }}</p></div>
      <form [formGroup]="form" (ngSubmit)="save()">
        <section class="panel">
          <div class="section-head"><span>◎</span><div><h2>{{ 'profile' | t }}</h2><p>{{ auth.user()?.email }}</p></div></div>
          <div class="fields">
            <label><span>{{ 'displayName' | t }}</span><input formControlName="displayName"></label>
            <label><span>{{ 'language' | t }}</span><select formControlName="language"><option value="FR">{{ 'french' | t }}</option><option value="EN">{{ 'english' | t }}</option></select></label>
            <label class="wide"><span>{{ 'timezone' | t }}</span><select formControlName="timezone"><option value="Europe/Paris">Europe / Paris</option><option value="Europe/London">Europe / London</option><option value="America/New_York">America / New York</option><option value="Asia/Tokyo">Asia / Tokyo</option></select></label>
          </div>
        </section>
        <section class="panel alert-panel">
          <div><span class="mail">✉</span><div><h2>{{ 'emailAlerts' | t }}</h2><p>{{ 'emailAlertsBody' | t }}</p></div></div>
          <label class="toggle"><input formControlName="emailNotificationsEnabled" type="checkbox"><span></span></label>
        </section>
        <div class="actions"><button class="signout" type="button" (click)="auth.logout()">{{ 'signOut' | t }}</button><button class="save" type="submit" [disabled]="saving()">{{ (saving() ? 'saving' : 'save') | t }}</button></div>
      </form>
    </div>
  `,
  styleUrl: './settings.component.scss'
})
export class SettingsComponent {
  readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  readonly saving = signal(false);
  readonly form = this.fb.nonNullable.group({
    displayName: [this.auth.user()?.displayName ?? '', [Validators.required, Validators.maxLength(80)]],
    language: [(this.auth.user()?.language ?? 'FR') as Language, Validators.required],
    timezone: [this.auth.user()?.timezone ?? 'Europe/Paris', Validators.required],
    emailNotificationsEnabled: [this.auth.user()?.emailNotificationsEnabled ?? true]
  });
  save(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.auth.updateSettings(this.form.getRawValue()).subscribe({
      next: () => this.saving.set(false),
      error: () => this.saving.set(false)
    });
  }
}

