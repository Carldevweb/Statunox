import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n.service';
import { LogoComponent } from '../../shared/logo.component';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, TranslatePipe, LogoComponent],
  templateUrl: './not-found.component.html',
  styleUrl: './not-found.component.scss',
})
export class NotFoundComponent {}
