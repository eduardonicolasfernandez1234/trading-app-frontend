import { Routes } from '@angular/router';

export const TRADES_ROUTES: Routes = [
  {
    path: 'accounts',
    loadComponent: () =>
      import('./pages/trade-account/trade-account-list/trade-account-list.page')
        .then(m => m.TradeAccountListPage),
  },
  {
    path: 'accounts/new',
    loadComponent: () =>
      import('./pages/trade-account/trade-account-form/trade-account-form.page')
        .then(m => m.TradeAccountFormPage),
  },
  {
    path: 'accounts/:id',
    loadComponent: () =>
      import('./pages/trade-account/trade-account-form/trade-account-form.page')
        .then(m => m.TradeAccountFormPage),
  },
  {
    path: '',
    loadComponent: () =>
      import('./pages/trade/trade-list/trade-list.page')
        .then(m => m.TradeListPage),
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./pages/trade/trade-form/trade-form.page')
        .then(m => m.TradeFormPage),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/trade/trade-detail/trade-detail.page')
        .then(m => m.TradeDetailPage),
  },
];
