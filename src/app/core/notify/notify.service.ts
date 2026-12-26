import { Injectable, inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { getApiErrorMessage } from '../api/api-error';

const SUCCESS_MS = 4000;
const WARN_MS = 6000;

/** Avisos emergentes de toda la app sobre el `MessageService` de PrimeNG. */
@Injectable({ providedIn: 'root' })
export class NotifyService {
  private readonly messages = inject(MessageService);

  success(summary: string): void {
    this.messages.add({ severity: 'success', summary, life: SUCCESS_MS });
  }

  warn(summary: string, detail?: string): void {
    this.messages.add({ severity: 'warn', summary, detail, life: WARN_MS });
  }

  /** Muestra el mensaje real del servidor o, si no hay, el texto alternativo. */
  error(error: unknown, fallback: string): void {
    this.messages.add({
      severity: 'error',
      summary: fallback,
      detail: getApiErrorMessage(error, ''),
      life: WARN_MS,
    });
  }
}
