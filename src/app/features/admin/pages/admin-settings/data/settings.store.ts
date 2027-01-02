import { Injectable, inject, linkedSignal, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { ApiClient, getApiErrorMessage } from '../../../../../core/api';
import { NotifyService } from '../../../../../core/notify';
import { SettingsService } from '../../../../../core/settings';
import { StoreSettingsDto } from '../../../../../shared/contracts';
import { createLoadable } from '../../../../../shared/utils';
import { cleanSettings, validateSettings } from './settings-validation';

/** Estado de la página de ajustes: carga, borrador y guardado. */
@Injectable()
export class SettingsStore {
  private readonly api = inject(ApiClient);
  private readonly settingsService = inject(SettingsService);
  private readonly notify = inject(NotifyService);

  // Se piden directo a la API: SettingsService devuelve valores por defecto si falla,
  // y guardarlos borraría los ajustes reales de la tienda.
  readonly load = createLoadable(() => this.api.getSettings());
  readonly draft = linkedSignal<StoreSettingsDto | null>(() => {
    const state = this.load.state();
    return state.status === 'ready' ? state.data : null;
  });
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  save(): void {
    const draft = this.draft();
    if (!draft || this.saving()) return;

    const settings = cleanSettings(draft);
    const problem = validateSettings(settings);
    this.error.set(problem);
    if (problem) return;

    this.saving.set(true);
    this.api
      .updateSettings(settings)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (updated) => {
          this.settingsService.setSettings(updated);
          this.draft.set(updated);
          this.notify.success('Ajustes guardados');
        },
        error: (error: unknown) =>
          this.error.set(
            `No se guardaron los ajustes. ${getApiErrorMessage(error, 'Revisa tu conexión e inténtalo de nuevo.')}`,
          ),
      });
  }
}
