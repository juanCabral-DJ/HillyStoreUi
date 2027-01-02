import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { StoreStatus } from '../../../../shared/utils';

/** Dirección, horario y cómo llegar a la tienda. */
@Component({
  selector: 'app-store-location',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './store-location.component.html',
  styleUrl: './store-location.component.scss',
})
export class StoreLocationComponent {
  readonly address = input.required<string>();
  /** Horario, ej. "9:00 a.m. – 5:00 p.m." */
  readonly hours = input.required<string>();
  /** Abierto / Cerrado según el horario de Ajustes */
  readonly status = input.required<StoreStatus>();
  readonly questionAsked = output<void>();

  /** Abre la ruta en Google Maps o en la app de mapas del teléfono */
  protected readonly directionsUrl = computed(
    () =>
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(this.address())}`,
  );
}
