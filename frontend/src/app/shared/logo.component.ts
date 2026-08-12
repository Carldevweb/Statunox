import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-logo',
  imports: [RouterLink],
  template: `
    <a class="logo-wrap" routerLink="/" aria-label="Statunox">
      <span class="mark" [style.width.px]="size" [style.height.px]="size" aria-hidden="true">
        <svg viewBox="0 0 48 48" role="img">
          <path d="M12 28h6l3-10 5 18 4-13 2 5h5" />
        </svg>
      </span>
      @if (wordmark) { <span class="wordmark">Statunox</span> }
    </a>
  `,
  styles: [`
    .logo-wrap { display:inline-flex; align-items:center; gap:12px; color:var(--text); text-decoration:none; }
    .mark { display:grid; place-items:center; border-radius:12px; background:var(--primary); box-shadow:0 10px 25px rgba(110,139,255,.25); }
    svg { width:76%; height:76%; fill:none; stroke:var(--signal); stroke-width:3; stroke-linecap:round; stroke-linejoin:round; }
    .wordmark { font-size:20px; font-weight:750; letter-spacing:-.5px; }
  `]
})
export class LogoComponent {
  @Input() size = 42;
  @Input() wordmark = true;
}

