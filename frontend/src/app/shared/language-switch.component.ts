import { Component, inject } from '@angular/core';
import { I18nService } from '../core/i18n.service';

@Component({
  selector: 'app-language-switch',
  template: `
    <div class="switcher" role="group" aria-label="Language">
      <button type="button" [class.active]="i18n.language() === 'FR'" (click)="i18n.setLanguage('FR')">FR</button>
      <button type="button" [class.active]="i18n.language() === 'EN'" (click)="i18n.setLanguage('EN')">EN</button>
    </div>
  `,
  styles: [`
    .switcher { display:flex; padding:3px; border:1px solid var(--border); border-radius:10px; background:var(--surface); }
    button { min-width:38px; min-height:34px; padding:0; border:0; border-radius:7px; color:var(--muted); background:transparent; font:700 11px/1 Inter,sans-serif; cursor:pointer; }
    button.active { color:var(--text); background:var(--elevated); }
    button:focus-visible { outline:2px solid var(--primary); outline-offset:2px; }
  `]
})
export class LanguageSwitchComponent {
  readonly i18n = inject(I18nService);
}

