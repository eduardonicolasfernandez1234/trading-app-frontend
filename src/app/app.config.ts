import {ApplicationConfig, provideBrowserGlobalErrorListeners} from '@angular/core';
import {provideRouter} from '@angular/router';
import {provideIcons} from '@ng-icons/core';

import {heroArrowLeft, heroPencilSquare, heroPlus, heroTrash,} from '@ng-icons/heroicons/outline';
import {routes} from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { httpErrorInterceptor } from '@/app/core/services/http-error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideIcons({
      heroPlus,
      heroPencilSquare,
      heroTrash,
      heroArrowLeft,
    }),
    provideHttpClient(
      withInterceptors([httpErrorInterceptor])
    ),
  ]
};
