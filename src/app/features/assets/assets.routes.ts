import {Routes} from '@angular/router';

export const ASSETS_ROUTES: Routes = [
  {
    path: 'asset-types',
    loadComponent: () =>
      import('@/app/features/assets/pages/asset-type/asset-type-list/asset-type-list.page')
        .then(m => m.AssetTypeListPage),
  },
  {
    path: 'asset-types/new',
    loadComponent: () =>
      import('@/app/features/assets/pages/asset-type/asset-type-form/asset-type-form.page')
        .then(m => m.AssetTypeFormPage),
  },
  {
    path: 'asset-types/:id',
    loadComponent: () =>
      import('@/app/features/assets/pages/asset-type/asset-type-form/asset-type-form.page')
        .then(m => m.AssetTypeFormPage),
  },
  {
    path: 'assets',
    loadComponent: () =>
      import('./pages/asset/asset-list/asset-list.page')
        .then(m => m.AssetListPage),
  },
  {
    path: 'assets/new',
    loadComponent: () =>
      import('./pages/asset/asset-form/asset-form.page')
        .then(m => m.AssetFormPage),
  },
  {
    path: 'assets/:id',
    loadComponent: () =>
      import('./pages/asset/asset-form/asset-form.page')
        .then(m => m.AssetFormPage),
  },
  {
    path: 'asset-swaps',
    loadComponent: () =>
      import('./pages/asset-swap/asset-swap-list/asset-swap-list.page')
        .then(m => m.AssetSwapListPage),
  },
  {
    path: 'asset-swaps/new',
    loadComponent: () =>
      import('./pages/asset-swap/asset-swap-form/asset-swap-form.page')
        .then(m => m.AssetSwapFormPage),
  },
  {
    path: 'asset-swaps/:id',
    loadComponent: () =>
      import('./pages/asset-swap/asset-swap-form/asset-swap-form.page')
        .then(m => m.AssetSwapFormPage),
  },
  {
    path: 'asset-trading-schedules',
    loadComponent: () =>
      import('./pages/asset-trading-schedule/asset-trading-schedule-list/asset-trading-schedule-list.page')
        .then(m => m.AssetTradingScheduleListPage),
  },
  {
    path: 'asset-trading-schedules/new',
    loadComponent: () =>
      import('./pages/asset-trading-schedule/asset-trading-schedule-form/asset-trading-schedule-form.page')
        .then(m => m.AssetTradingScheduleFormPage),
  },
  {
    path: 'asset-trading-schedules/:id',
    loadComponent: () =>
      import('./pages/asset-trading-schedule/asset-trading-schedule-form/asset-trading-schedule-form.page')
        .then(m => m.AssetTradingScheduleFormPage),
  },
];
