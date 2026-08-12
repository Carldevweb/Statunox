import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { TranslatePipe } from '../core/i18n.service';
import { LanguageSwitchComponent } from '../shared/language-switch.component';
import { LogoComponent } from '../shared/logo.component';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslatePipe, LanguageSwitchComponent, LogoComponent],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <app-logo />
        <nav aria-label="Primary">
          <a routerLink="/app/dashboard" routerLinkActive="active"><span>⌁</span>{{ 'navOverview' | t }}</a>
          <a routerLink="/app/monitors" routerLinkActive="active"><span>◉</span>{{ 'navMonitors' | t }}</a>
          <a routerLink="/app/incidents" routerLinkActive="active"><span>△</span>{{ 'navIncidents' | t }}</a>
          <a routerLink="/app/settings" routerLinkActive="active"><span>⌘</span>{{ 'navSettings' | t }}</a>
        </nav>
        <div class="sidebar-spacer"></div>
        <a class="docs" href="/swagger-ui.html" target="_blank" rel="noreferrer"><span>?</span>{{ 'navDocs' | t }}</a>
        <div class="profile">
          <div class="avatar">{{ initials }}</div>
          <div><strong>{{ auth.user()?.displayName ?? 'Statunox' }}</strong><small>{{ auth.user()?.email }}</small></div>
        </div>
      </aside>
      <div class="main-column">
        <header class="topbar">
          <div class="mobile-brand"><app-logo [size]="38" /></div>
          <div class="top-actions"><app-language-switch /><button class="icon-btn" type="button" aria-label="Notifications">♢</button></div>
        </header>
        <main><router-outlet /></main>
      </div>
      <nav class="mobile-nav" aria-label="Mobile">
        <a routerLink="/app/dashboard" routerLinkActive="active"><span>⌁</span>{{ 'navOverview' | t }}</a>
        <a routerLink="/app/monitors" routerLinkActive="active"><span>◉</span>{{ 'navMonitors' | t }}</a>
        <a routerLink="/app/incidents" routerLinkActive="active"><span>△</span>{{ 'navIncidents' | t }}</a>
      </nav>
    </div>
  `,
  styleUrl: './app-shell.component.scss'
})
export class AppShellComponent {
  readonly auth = inject(AuthService);
  get initials(): string {
    return (this.auth.user()?.displayName ?? 'S').split(' ').slice(0, 2).map(value => value[0]).join('').toUpperCase();
  }
}
