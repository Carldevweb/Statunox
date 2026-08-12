import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n.service';
import { LanguageSwitchComponent } from '../../shared/language-switch.component';
import { LogoComponent } from '../../shared/logo.component';

@Component({
  selector: 'app-landing',
  imports: [RouterLink, TranslatePipe, LanguageSwitchComponent, LogoComponent],
  template: `
    <div class="landing">
      <header>
        <app-logo [size]="42" />
        <div class="header-actions">
          <app-language-switch />
          <a class="login-link" routerLink="/login">{{ 'landingLogin' | t }}</a>
          <a class="button primary" routerLink="/register">{{ 'landingCta' | t }} <span>→</span></a>
        </div>
      </header>
      <main>
        <section class="hero">
          <div class="hero-copy">
            <div class="eyebrow"><i></i>{{ 'landingEyebrow' | t }}</div>
            <h1>{{ 'landingTitleA' | t }}<br><em>{{ 'landingTitleB' | t }}</em></h1>
            <p>{{ 'landingBody' | t }}</p>
            <div class="hero-actions">
              <a class="button primary" routerLink="/register">{{ 'landingCta' | t }} <span>→</span></a>
              <a class="button secondary" routerLink="/login">{{ 'landingLogin' | t }}</a>
            </div>
            <div class="trust-row"><span>✓ HTTP/HTTPS</span><span>✓ SSE</span><span>✓ FR / EN</span></div>
          </div>
          <div class="product-frame" aria-hidden="true">
            <div class="frame-glow"></div>
            <div class="window-bar"><span></span><span></span><span></span><b>app.statunox.dev</b></div>
            <div class="mini-app">
              <div class="mini-side"><app-logo [size]="32" [wordmark]="false" /><i></i><i></i><i></i><i></i></div>
              <div class="mini-main">
                <div class="live-label"><i></i>{{ 'liveStatus' | t }}</div>
                <div class="system-row"><div><strong>{{ 'allSystems' | t }}</strong><small>28 419 {{ 'checksToday' | t }}</small></div><span>99.99%</span></div>
                <div class="kpis">
                  <article><small>{{ 'responseTime' | t }}</small><strong>184 <b>ms</b></strong><em>↘ 12%</em></article>
                  <article><small>{{ 'uptime' | t }}</small><strong>99.98 <b>%</b></strong><em>↗ 0.4%</em></article>
                </div>
                <div class="chart-card">
                  <div class="chart-head"><strong>{{ 'responseEvolution' | t }}</strong><span>{{ 'last24h' | t }}</span></div>
                  <svg viewBox="0 0 520 160" preserveAspectRatio="none">
                    <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E8BFF" stop-opacity=".32"/><stop offset="1" stop-color="#6E8BFF" stop-opacity="0"/></linearGradient></defs>
                    <path class="area" d="M0 120 C35 112 45 84 76 95 S130 135 164 91 S215 64 248 82 S300 104 334 53 S385 68 420 45 S474 62 520 30 L520 160 L0 160Z"/>
                    <path class="line" d="M0 120 C35 112 45 84 76 95 S130 135 164 91 S215 64 248 82 S300 104 334 53 S385 68 420 45 S474 62 520 30"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section class="features">
          <article><span>⌾</span><h2>{{ 'secureByDesign' | t }}</h2><p>{{ 'secureBody' | t }}</p></article>
          <article><span>ϟ</span><h2>{{ 'realtime' | t }}</h2><p>{{ 'realtimeBody' | t }}</p></article>
          <article><span>文</span><h2>{{ 'bilingual' | t }}</h2><p>{{ 'bilingualBody' | t }}</p></article>
        </section>
      </main>
    </div>
  `,
  styleUrl: './landing.component.scss'
})
export class LandingComponent {}

