import {Routes} from '@angular/router';

export const TELEGRAM_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/telegram-list/telegram-list.page').then((m) => m.TelegramListPage),
  },
  {
    path: 'messages',
    loadComponent: () =>
      import('./pages/raw-messages/raw-messages.page').then((m) => m.RawMessagesPage),
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./pages/telegram-form/telegram-form.page').then((m) => m.TelegramFormPage),
  },
  {
    path: ':id/auth',
    loadComponent: () =>
      import('./pages/telegram-auth/telegram-auth.page').then((m) => m.TelegramAuthPage),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/telegram-form/telegram-form.page').then((m) => m.TelegramFormPage),
  },
];
