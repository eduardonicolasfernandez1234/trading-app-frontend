import {Routes} from '@angular/router';
import {MainLayout} from './core/layout/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.page/dashboard.page')
            .then(m => m.DashboardPage),
      },
      {
        path: 'signals',
        loadChildren: () =>
          import('./features/signals/signals.routes')
            .then(m => m.SIGNALS_ROUTES),
      },
      {
        path: 'assets',
        loadChildren: () =>
          import('./features/assets/assets.routes')
            .then(m => m.ASSETS_ROUTES),
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
    ],
  },
];
