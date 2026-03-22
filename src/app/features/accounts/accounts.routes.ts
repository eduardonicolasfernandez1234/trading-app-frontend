import { Routes } from '@angular/router';

export const ACCOUNTS_ROUTES: Routes = [
  {
    path: 'users',
    loadComponent: () =>
      import('./pages/user-list/user-list.page')
        .then(m => m.UserListPage),
  },
  {
    path: 'users/new',
    loadComponent: () =>
      import('./pages/user-form/user-form.page')
        .then(m => m.UserFormPage),
  },
  {
    path: 'users/:id',
    loadComponent: () =>
      import('./pages/user-form/user-form.page')
        .then(m => m.UserFormPage),
  },
  {
    path: '',
    redirectTo: 'users',
    pathMatch: 'full',
  },
];
