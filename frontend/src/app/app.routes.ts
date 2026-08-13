import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { AUTH_ROUTES } from './features/auth/auth.routes';
import { MONITOR_ROUTES } from './features/monitors/monitor.routes';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/landing/landing.component').then((module) => module.LandingComponent),
    title: 'Statunox — Website & API monitoring',
  },
  ...AUTH_ROUTES,
  {
    path: 'app',
    loadComponent: () =>
      import('./layout/app-shell.component').then((module) => module.AppShellComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(
            (module) => module.DashboardComponent,
          ),
      },
      ...MONITOR_ROUTES,
      {
        path: 'incidents',
        loadComponent: () =>
          import('./features/incidents/incidents.component').then(
            (module) => module.IncidentsComponent,
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.component').then(
            (module) => module.SettingsComponent,
          ),
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/errors/not-found.component').then((module) => module.NotFoundComponent),
    title: 'Statunox — 404',
  },
];
