import { Routes } from '@angular/router';

export const ANALYTICS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/analytics-snapshot/analytics-snapshot-list.page')
        .then(m => m.AnalyticsSnapshotListPage),
  },
  {
    path: 'signal-performance',
    loadComponent: () =>
      import('./pages/signal-performance/signal-performance-list.page')
        .then(m => m.SignalPerformanceListPage),
  },
];
