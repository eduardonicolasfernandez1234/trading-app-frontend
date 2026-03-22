import {Routes} from '@angular/router';
import {SignalsListPage} from '@/app/features/signals/pages/signals-trading/signals-list.page/signals-list.page';
import {SignalFormPage} from '@/app/features/signals/pages/signals-trading/signals-form.page/signals-form.page';
import {
  SignalsSourceListPage
} from '@/app/features/signals/pages/signals-sources/signals-source-list.page/signals-source-list.page';
import {
  SignalsSourceFormPage
} from '@/app/features/signals/pages/signals-sources/signals-source-form.page/signals-source-form.page';
import {
  SignalsProviderListPage
} from '@/app/features/signals/pages/signals-providers/signals-providers-list.page/signals-providers-list.page';
import {
  SignalsProviderFormPage
} from '@/app/features/signals/pages/signals-providers/signals-providers-form.page/signals-providers-form.page';

export const SIGNALS_ROUTES: Routes = [
  {
    path: 'trading',
    children: [
      {
        path: '',
        component: SignalsListPage,
      },
      {
        path: 'new',
        component: SignalFormPage,
      },
      {
        path: ':id',
        component: SignalFormPage,
      },
    ]
  },
  {
    path: 'sources',
    children: [
      {
        path: '',
        component: SignalsSourceListPage,
      },
      {
        path: 'new',
        component: SignalsSourceFormPage,
      },
      {
        path: ':id',
        component: SignalsSourceFormPage,
      },
    ],
  },
  {
    path: 'providers',
    children: [
      {
        path: '',
        component: SignalsProviderListPage,
      },
      {
        path: 'new',
        component: SignalsProviderFormPage,
      },
      {
        path: ':id',
        component: SignalsProviderFormPage,
      },
    ],
  },
];
