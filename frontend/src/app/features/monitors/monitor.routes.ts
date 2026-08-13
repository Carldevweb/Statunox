import { Routes } from '@angular/router';

const loadMonitorForm = () =>
  import('./monitor-form.component').then((module) => module.MonitorFormComponent);

export const MONITOR_ROUTES: Routes = [
  {
    path: 'monitors',
    loadComponent: () => import('./monitors.component').then((module) => module.MonitorsComponent),
  },
  { path: 'monitors/new', loadComponent: loadMonitorForm },
  { path: 'monitors/:id/edit', loadComponent: loadMonitorForm },
  {
    path: 'monitors/:id',
    loadComponent: () =>
      import('./monitor-detail.component').then((module) => module.MonitorDetailComponent),
  },
];
