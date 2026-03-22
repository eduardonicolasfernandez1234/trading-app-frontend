import {Routes} from '@angular/router';
import {MainLayout} from './core/layout/main-layout/main-layout';
import {authGuard} from './features/auth/guards/auth.guard';

export const routes: Routes = [
  // Rutas públicas de autenticación (sin layout ni guard)
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },

  // Rutas protegidas (requieren sesión activa)
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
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
        path: 'telegram',
        loadChildren: () =>
          import('./features/telegram/telegram.routes')
            .then((m) => m.TELEGRAM_ROUTES),
      },
      {
        path: 'trades',
        loadChildren: () =>
          import('./features/trades/trades.routes')
            .then((m) => m.TRADES_ROUTES),
      },
      {
        path: 'analytics',
        loadChildren: () =>
          import('./features/analytics/analytics.routes')
            .then((m) => m.ANALYTICS_ROUTES),
      },
      {
        path: 'accounts',
        loadChildren: () =>
          import('./features/accounts/accounts.routes')
            .then((m) => m.ACCOUNTS_ROUTES),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/auth/pages/profile/profile.page')
            .then((m) => m.ProfilePage),
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
    ],
  },

  // Cualquier ruta desconocida redirige al login
  {
    path: '**',
    redirectTo: 'auth/login',
  },
];
