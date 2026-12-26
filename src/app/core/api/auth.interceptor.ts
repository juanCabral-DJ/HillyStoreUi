import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API_BASE_URL, AUTH_TOKEN_PROVIDER, SESSION_EXPIRED_HANDLER } from './api.tokens';
import { isApiError } from './api-error';

/**
 * Adjunta el encabezado `Authorization: Bearer <token>` únicamente en las peticiones
 * que exigen sesión (`/api/admin/**` y el cambio de contraseña) y cierra la sesión si
 * el backend la rechaza.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const baseUrl = inject(API_BASE_URL).replace(/\/+$/, '');
  const needsSession =
    req.url.startsWith(`${baseUrl}/admin`) || req.url === `${baseUrl}/auth/change-password`;

  if (!needsSession) {
    return next(req);
  }

  const token = inject(AUTH_TOKEN_PROVIDER)();
  const onSessionExpired = inject(SESSION_EXPIRED_HANDLER);
  const authorizedReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authorizedReq).pipe(
    catchError((error: unknown) => {
      if (isApiError(error) && error.status === 401) {
        onSessionExpired();
      }
      return throwError(() => error);
    }),
  );
};
