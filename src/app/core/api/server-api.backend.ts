import { FetchBackend, HttpErrorResponse, HttpEvent, HttpRequest } from '@angular/common/http';
import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable, throwError, timeout } from 'rxjs';

/** Origen del backend .NET usado por el servidor (variable API_URL). */
export const SERVER_API_ORIGIN = new InjectionToken<string | null>('SERVER_API_ORIGIN');

/** Un backend dormido no debe dejar la página en blanco: pasado este tiempo carga el navegador. */
export const SERVER_API_TIMEOUT_MS = 5000;

/**
 * Durante el SSR envía `/api/**` directo al backend. Se hace en el último eslabón, y no en un
 * interceptor, para que la caché de transferencia guarde la misma URL relativa que pide el navegador.
 */
@Injectable()
export class ServerApiBackend extends FetchBackend {
  private readonly origin = inject(SERVER_API_ORIGIN);

  override handle(req: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    return super.handle(req.clone({ url: this.resolve(req.url) })).pipe(
      timeout({
        each: SERVER_API_TIMEOUT_MS,
        with: () =>
          throwError(
            () => new HttpErrorResponse({ status: 0, statusText: 'Timeout', url: req.url }),
          ),
      }),
    );
  }

  private resolve(url: string): string {
    if (!this.origin) return url;
    const { pathname, search } = new URL(url, this.origin);
    return pathname.startsWith('/api/') ? `${this.origin}${pathname}${search}` : url;
  }
}
