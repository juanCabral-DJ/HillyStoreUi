import { Component, inject, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ApiClient, getApiErrorMessage } from '../../../../core/api';
import { NotifyService } from '../../../../core/notify';
import { SeoService } from '../../../../core/seo';
import { SettingsService } from '../../../../core/settings';
import { StoreSettingsDto } from '../../../../shared/contracts';
import { LoadErrorComponent } from '../../../../shared/ui';
import { createLoadable } from '../../../../shared/utils';
import { validateSettings } from './settings-validation';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [FormsModule, LoadErrorComponent],
  templateUrl: './admin-settings.component.html',
  styleUrl: './admin-settings.component.scss',
})
export class AdminSettingsComponent {
  private readonly api = inject(ApiClient);
  private readonly settingsService = inject(SettingsService);
  private readonly notify = inject(NotifyService);

  // Se piden directo a la API: SettingsService devuelve valores por defecto si falla,
  // y guardarlos borraría los ajustes reales de la tienda.
  protected readonly load = createLoadable(() => this.api.getSettings());
  readonly form = linkedSignal<StoreSettingsDto | null>(() => {
    const state = this.load.state();
    return state.status === 'ready' ? state.data : null;
  });

  readonly isSaving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    inject(SeoService).setPageSeo({
      title: 'Ajustes de la Tienda · Panel Admin | HillyStore',
      noIndex: true,
    });
  }

  patch<K extends keyof StoreSettingsDto>(key: K, value: StoreSettingsDto[K]): void {
    this.form.update((form) => form && { ...form, [key]: value });
  }

  onSave(): void {
    const form = this.form();
    if (!form || this.isSaving()) return;

    const payload: StoreSettingsDto = {
      ...form,
      whatsAppNumber: form.whatsAppNumber.replace(/[^\d+]/g, ''),
      address: form.address.trim(),
      instagramUrl: form.instagramUrl?.trim() ?? '',
      facebookUrl: form.facebookUrl?.trim() || null,
      tikTokUrl: form.tikTokUrl?.trim() || null,
    };
    const problem = validateSettings(payload);
    this.errorMessage.set(problem);
    if (problem) return;

    this.isSaving.set(true);
    this.api
      .updateSettings(payload)
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: (updated) => {
          this.settingsService.setSettings(updated);
          this.form.set(updated);
          this.notify.success('Ajustes guardados');
        },
        error: (error: unknown) =>
          this.errorMessage.set(
            `No se guardaron los ajustes. ${getApiErrorMessage(error, 'Revisa tu conexión e inténtalo de nuevo.')}`,
          ),
      });
  }
}
