import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n.service';
import { LogoComponent } from '../../shared/logo.component';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, TranslatePipe, LogoComponent],
  template: `
    <main><app-logo [size]="48" /><div class="code">404</div><h1>{{ 'pageNotFound' | t }}</h1><p>{{ 'pageNotFoundBody' | t }}</p><a routerLink="/">{{ 'backHome' | t }} →</a></main>
  `,
  styles: [`
    main { min-height:100vh; padding:30px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; background:radial-gradient(circle,rgba(110,139,255,.1),transparent 28%),var(--background); }
    .code { margin-top:40px; color:var(--primary); font-size:72px; font-weight:800; line-height:1; letter-spacing:-5px; }
    h1 { margin:18px 0 9px; font-size:28px; } p { margin:0 0 28px; color:var(--muted); font-size:13px; }
    a { min-width:180px; height:48px; display:grid; place-items:center; border-radius:10px; color:var(--text); background:var(--primary); text-decoration:none; font-size:13px; font-weight:700; }
  `]
})
export class NotFoundComponent {}
