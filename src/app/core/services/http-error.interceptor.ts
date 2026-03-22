import {inject} from '@angular/core';
import {HttpErrorResponse, HttpInterceptorFn,} from '@angular/common/http';
import {catchError, throwError} from 'rxjs';
import {ToastService} from '@/app/core/services/toast.service';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {

      // 4xx — client / validation errors (401 is handled by authInterceptor)
      if (error.status >= 402 && error.status < 500) {
        toast.error(
          error.error?.detail ||
          error.error?.message ||
          'Something went wrong'
        );
      }

      // 5xx — server errors
      if (error.status >= 500) {
        toast.error('Server error. Please try again later.');
      }

      return throwError(() => error);
    })
  );
};
