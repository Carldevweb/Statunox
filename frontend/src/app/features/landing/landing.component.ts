import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n.service';
import { LanguageSwitchComponent } from '../../shared/language-switch.component';
import { LogoComponent } from '../../shared/logo.component';

@Component({
  selector: 'app-landing',
  imports: [RouterLink, TranslatePipe, LanguageSwitchComponent, LogoComponent],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
})
export class LandingComponent {}
