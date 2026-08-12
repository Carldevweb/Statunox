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
  styleUrl: './not-found.component.scss'
})
export class NotFoundComponent {}
