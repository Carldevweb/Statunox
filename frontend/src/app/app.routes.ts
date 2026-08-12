import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { AppShellComponent } from './layout/app-shell.component';
import { AuthComponent } from './features/auth/auth.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { IncidentsComponent } from './features/incidents/incidents.component';
import { LandingComponent } from './features/landing/landing.component';
import { MonitorFormComponent } from './features/monitors/monitor-form.component';
import { MonitorDetailComponent } from './features/monitors/monitor-detail.component';
import { MonitorsComponent } from './features/monitors/monitors.component';
import { SettingsComponent } from './features/settings/settings.component';
import { NotFoundComponent } from './features/errors/not-found.component';
import { RecoveryComponent } from './features/auth/recovery.component';

export const routes: Routes = [
  { path: '', component: LandingComponent, title: 'Statunox — Website & API monitoring' },
  { path: 'login', component: AuthComponent, data: { mode: 'login' }, title: 'Statunox — Login' },
  {
    path: 'register',
    component: AuthComponent,
    data: { mode: 'register' },
    title: 'Statunox — Register',
  },
  { path: 'forgot-password', component: RecoveryComponent, data: { mode: 'forgot' } },
  { path: 'reset-password', component: RecoveryComponent, data: { mode: 'reset' } },
  { path: 'verify-email', component: RecoveryComponent, data: { mode: 'verify' } },
  {
    path: 'app',
    component: AppShellComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'monitors', component: MonitorsComponent },
      { path: 'monitors/new', component: MonitorFormComponent },
      { path: 'monitors/:id/edit', component: MonitorFormComponent },
      { path: 'monitors/:id', component: MonitorDetailComponent },
      { path: 'incidents', component: IncidentsComponent },
      { path: 'settings', component: SettingsComponent },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', component: NotFoundComponent, title: 'Statunox — 404' },
];
