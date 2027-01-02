import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

interface SheinEntryInfo {
  sheinEntry: string;
}

const isEntryInfo = (info: unknown): info is SheinEntryInfo =>
  typeof (info as SheinEntryInfo | null)?.sheinEntry === 'string';

/**
 * Lleva a la página del encargo el link pegado en otra página.
 * Va en `info`, que no queda en la URL ni en el historial: al recargar no se repite.
 */
@Injectable({ providedIn: 'root' })
export class SheinEntryService {
  private readonly router = inject(Router);

  start(text: string): void {
    void this.router.navigate(['/pedidos-shein'], { info: { sheinEntry: text } });
  }

  /** Lo pegado, si se llegó desde `start`. Solo sirve mientras se crea la página. */
  received(): string {
    const info = this.router.currentNavigation()?.extras.info;
    return isEntryInfo(info) ? info.sheinEntry : '';
  }
}
