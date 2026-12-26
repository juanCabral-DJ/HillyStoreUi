import { Injectable, RESPONSE_INIT, inject } from '@angular/core';

/** Fija el código HTTP de la página renderizada en el servidor (404, 503). En el navegador no hace nada. */
@Injectable({ providedIn: 'root' })
export class ResponseStatusService {
  private readonly response = inject(RESPONSE_INIT, { optional: true });

  set(status: number): void {
    if (this.response) this.response.status = status;
  }
}
