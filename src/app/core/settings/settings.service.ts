import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, of, tap } from 'rxjs';
import { StoreSettingsDto } from '../../shared/contracts';
import { formatHour, getStoreStatus } from '../../shared/utils';
import { ApiClient } from '../api/api.client';

export const DEFAULT_STORE_SETTINGS: StoreSettingsDto = {
  whatsAppNumber: '8097783748',
  address: 'Calle 0001, El Llano, Baní, República Dominicana',
  opensAt: '09:00',
  closesAt: '17:00',
  instagramUrl: '',
  facebookUrl: null,
  tikTokUrl: null,
  depositPercentage: 50,
  sheinMinDays: 15,
  sheinMaxDays: 20,
};

/**
 * Carga una vez los ajustes de la tienda y los comparte en toda la app,
 * manteniendo valores por defecto seguros si la API falla o aún no responde.
 */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly api = inject(ApiClient);
  private loaded = false;

  private readonly state = signal<StoreSettingsDto>(DEFAULT_STORE_SETTINGS);
  readonly loading = signal<boolean>(false);

  /** Ajustes actuales (siempre tiene al menos los valores por defecto) */
  readonly settings = this.state.asReadonly();

  /** Selectores computados listos para usar en templates y servicios */
  readonly whatsAppNumber = computed(() => this.state().whatsAppNumber.trim());
  readonly depositPercentage = computed(() => this.state().depositPercentage);
  readonly sheinDaysRange = computed(
    () => `${this.state().sheinMinDays} a ${this.state().sheinMaxDays} días`,
  );
  /** '9:00 a.m. – 5:00 p.m.' */
  readonly hoursRange = computed(
    () => `${formatHour(this.state().opensAt)} – ${formatHour(this.state().closesAt)}`,
  );
  readonly storeStatus = computed(() =>
    getStoreStatus(this.state().opensAt, this.state().closesAt),
  );

  /**
   * Carga los ajustes desde la API una sola vez.
   * Si la API falla conserva `DEFAULT_STORE_SETTINGS` y vuelve a intentarlo en la próxima llamada.
   */
  load(force = false): Observable<StoreSettingsDto> {
    if (this.loaded && !force) {
      return of(this.state());
    }

    this.loading.set(true);
    return this.api.getSettings().pipe(
      tap((remote) => {
        this.state.set({ ...DEFAULT_STORE_SETTINGS, ...remote });
        this.loaded = true;
      }),
      catchError(() => of(this.state())),
      finalize(() => this.loading.set(false)),
    );
  }

  /** Actualiza el estado en memoria tras guardar cambios en /admin/ajustes */
  setSettings(updated: StoreSettingsDto): void {
    this.state.set(updated);
    this.loaded = true;
  }
}
