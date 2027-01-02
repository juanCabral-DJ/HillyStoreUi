import { ChangeDetectionStrategy, Component, model } from '@angular/core';

/** Interruptor de "disponible en tienda" de una prenda. */
@Component({
  selector: 'app-availability-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './availability-switch.component.html',
  styleUrl: './availability-switch.component.scss',
})
export class AvailabilitySwitchComponent {
  readonly available = model.required<boolean>();
}
