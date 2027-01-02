import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AnimateOnScroll } from 'primeng/animateonscroll';
import { DEFAULT_STORE_SETTINGS } from '../../../../core/settings';
import { StoreSettingsDto } from '../../../../shared/contracts';
import { StoreStatus } from '../../../../shared/utils';

/** Dirección, horario y mapa de la tienda. */
@Component({
  selector: 'app-store-location',
  imports: [AnimateOnScroll],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './store-location.component.html',
  styleUrl: './store-location.component.scss',
})
export class StoreLocationComponent {
  private readonly sanitizer = inject(DomSanitizer);

  readonly settings = input.required<StoreSettingsDto>();
  /** Horario, ej. "9:00 a.m. – 5:00 p.m." */
  readonly hours = input.required<string>();
  /** Abierto / Cerrado según el horario de Ajustes */
  readonly status = input.required<StoreStatus>();
  readonly locationAsked = output<void>();

  private readonly address = computed(
    () => this.settings().address || DEFAULT_STORE_SETTINGS.address,
  );

  /** El mapa se crea en el navegador: desde el servidor se cargaría dos veces, al llegar y al hidratar */
  protected readonly showMap = signal(false);

  /** URL del mapa embebido de Google Maps con sanitización segura */
  readonly mapEmbedUrl = computed<SafeResourceUrl>(() => {
    const query = encodeURIComponent(this.address());
    const url = `https://www.google.com/maps?q=${query}&z=16&output=embed`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  /** URL para abrir la ruta en la aplicación de Google Maps / GPS del móvil */
  readonly directionsUrl = computed(
    () =>
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(this.address())}`,
  );

  constructor() {
    afterNextRender(() => this.showMap.set(true));
  }
}
