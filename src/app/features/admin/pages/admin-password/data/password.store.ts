import { Injectable, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { ApiClient, getApiErrorMessage } from '../../../../../core/api';
import { NotifyService } from '../../../../../core/notify';
import { EMPTY_PASSWORD_DRAFT, validatePasswordChange } from './password-validation';

/** Estado de la página de contraseña: borrador y guardado. */
@Injectable()
export class PasswordStore {
  private readonly api = inject(ApiClient);
  private readonly notify = inject(NotifyService);

  readonly draft = signal(EMPTY_PASSWORD_DRAFT);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  save(): void {
    if (this.saving()) return; // doble clic
    const draft = this.draft();
    const problem = validatePasswordChange(draft);
    this.error.set(problem);
    if (problem) return;

    this.saving.set(true);
    this.api
      .changePassword({ currentPassword: draft.current, newPassword: draft.next })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.draft.set(EMPTY_PASSWORD_DRAFT);
          this.notify.success('Contraseña cambiada');
        },
        error: (error: unknown) =>
          this.error.set(
            `No se cambió la contraseña. ${getApiErrorMessage(error, 'Revisa tu conexión e inténtalo de nuevo.')}`,
          ),
      });
  }
}
