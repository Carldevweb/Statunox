import { HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';

let refreshing = false;
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const http = inject(HttpClient);
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || request.url.includes('/api/auth/') || refreshing) {
        return throwError(() => error);
      }
      refreshing = true;
      return http.post('/api/auth/refresh', {}).pipe(
        switchMap(() => {
          refreshing = false;
          return next(request);
        }),
        catchError((refreshError) => {
          refreshing = false;
          return throwError(() => refreshError);
        }),
      );
    }),
  );
};
