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
  styleUrl: './logo.component.scss'
})
export class LogoComponent {
  @Input() size = 42;
  @Input() wordmark = true;
}
