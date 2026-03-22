import {ApplicationConfig, provideBrowserGlobalErrorListeners} from '@angular/core';
import {provideRouter} from '@angular/router';
import {provideIcons} from '@ng-icons/core';

import {
  heroArrowLeft,
  heroArrowRightOnRectangle,
  heroBell,
  heroBriefcase,
  heroChartPie,
  heroUsers,
  heroChartBar,
  heroCheck,
  heroCheckCircle,
  heroCog6Tooth,
  heroDevicePhoneMobile,
  heroExclamationCircle,
  heroExclamationTriangle,
  heroEye,
  heroEyeSlash,
  heroKey,
  heroLockClosed,
  heroMoon,
  heroPencilSquare,
  heroPlay,
  heroPlus,
  heroSignal,
  heroStop,
  heroSun,
  heroTrash,
  heroUser,
  heroXCircle,
} from '@ng-icons/heroicons/outline';
import {routes} from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { httpErrorInterceptor } from '@/app/core/services/http-error.interceptor';
import { authInterceptor } from '@/app/features/auth/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideIcons({
      heroPlus,
      heroPencilSquare,
      heroTrash,
      heroArrowLeft,
      heroUser,
      heroArrowRightOnRectangle,
      heroBriefcase,
      heroChartPie,
      heroUsers,
      heroSun,
      heroMoon,
      heroSignal,
      heroChartBar,
      heroCog6Tooth,
      heroBell,
      heroDevicePhoneMobile,
      heroKey,
      heroPlay,
      heroStop,
      heroCheck,
      heroCheckCircle,
      heroXCircle,
      heroExclamationCircle,
      heroExclamationTriangle,
      heroLockClosed,
      heroEye,
      heroEyeSlash,
    }),
    // httpErrorInterceptor va primero: sus catchError se ejecutan DESPUÉS que authInterceptor
    // authInterceptor va segundo: maneja 401 con refresh antes de que llegue al error interceptor
    provideHttpClient(
      withInterceptors([httpErrorInterceptor, authInterceptor])
    ),
  ]
};
