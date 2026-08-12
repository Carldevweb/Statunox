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
  styleUrl: './language-switch.component.scss'
})
export class LanguageSwitchComponent {
  readonly i18n = inject(I18nService);
}
