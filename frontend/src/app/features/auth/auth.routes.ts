import { Routes } from '@angular/router';

const loadAuth = () => import('./auth/auth.component').then((module) => module.AuthComponent);
const loadRecovery = () =>
  import('./recovery/recovery.component').then((module) => module.RecoveryComponent);

export const AUTH_ROUTES: Routes = [
  { path: 'login', loadComponent: loadAuth, data: { mode: 'login' }, title: 'Statunox — Login' },
  {
    path: 'register',
    loadComponent: loadAuth,
    data: { mode: 'register' },
    title: 'Statunox — Register',
  },
  { path: 'forgot-password', loadComponent: loadRecovery, data: { mode: 'forgot' } },
  { path: 'reset-password', loadComponent: loadRecovery, data: { mode: 'reset' } },
  { path: 'verify-email', loadComponent: loadRecovery, data: { mode: 'verify' } },
];
