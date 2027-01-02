import { signal } from '@angular/core';
import { Observable, finalize } from 'rxjs';

export interface DeleteHandlers {
  deleted: () => void;
  failed: (error: unknown) => void;
}

/** Estado de un borrado con confirmación. Si falla, la confirmación sigue abierta. */
export class DeleteRequest<T> {
  /** Elemento por confirmar, o null si no hay nada pendiente */
  readonly target = signal<T | null>(null);
  readonly busy = signal(false);

  ask(target: T): void {
    this.target.set(target);
  }

  cancel(): void {
    this.target.set(null);
  }

  confirm(request: (target: T) => Observable<unknown>, on: DeleteHandlers): void {
    const target = this.target();
    if (!target || this.busy()) return;
    this.busy.set(true);
    request(target)
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe({
        complete: () => {
          this.target.set(null);
          on.deleted();
        },
        error: (error: unknown) => on.failed(error),
      });
  }
}
