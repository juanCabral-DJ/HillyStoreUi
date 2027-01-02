import { WritableSignal, signal } from '@angular/core';
import { Observable, finalize } from 'rxjs';
import { getApiErrorMessage } from '../../../core/api';

const OFFLINE_REASON = 'Revisa tu conexión e inténtalo de nuevo.';

export interface SaveHandlers {
  saved: () => void;
  /** Recibe el motivo del servidor y devuelve el aviso que verá la persona */
  failed: (reason: string) => string;
}

/** Estado de un formulario "crear o editar" en una ventana: qué se edita, el borrador y su guardado. */
export class EditDialog<T, D> {
  readonly isOpen = signal(false);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  /** Elemento que se edita, o null si se está creando */
  readonly editing = signal<T | null>(null);
  readonly draft: WritableSignal<D>;

  constructor(initial: D) {
    this.draft = signal(initial);
  }

  open(editing: T | null, draft: D): void {
    this.editing.set(editing);
    this.draft.set(draft);
    this.error.set(null);
    this.isOpen.set(true);
  }

  /** No se cierra mientras guarda */
  close(): void {
    if (!this.saving()) this.isOpen.set(false);
  }

  /** Guarda si no hay `problem`. Ignora el doble clic y solo se cierra si todo salió bien. */
  save(problem: string | null, request: () => Observable<unknown>, on: SaveHandlers): void {
    if (this.saving()) return;
    this.error.set(problem);
    if (problem) return;

    this.saving.set(true);
    request()
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        complete: () => {
          this.isOpen.set(false);
          on.saved();
        },
        error: (error: unknown) =>
          this.error.set(on.failed(getApiErrorMessage(error, OFFLINE_REASON))),
      });
  }
}
