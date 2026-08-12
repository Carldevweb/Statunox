import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { TranslatePipe } from '../core/i18n.service';
import { LanguageSwitchComponent } from '../shared/language-switch.component';
import { LogoComponent } from '../shared/logo.component';

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    TranslatePipe,
    LanguageSwitchComponent,
    LogoComponent,
  ],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
})
export class AppShellComponent {
  readonly auth = inject(AuthService);
  get initials(): string {
    return (this.auth.user()?.displayName ?? 'S')
      .split(' ')
      .slice(0, 2)
      .map((value) => value[0])
      .join('')
      .toUpperCase();
  }
}
