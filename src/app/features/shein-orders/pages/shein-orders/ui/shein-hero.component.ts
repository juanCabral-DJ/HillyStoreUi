import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Título y condiciones del pedido de Shein. */
@Component({
  selector: 'app-shein-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shein-hero.component.html',
  styleUrl: './shein-hero.component.scss',
})
export class SheinHeroComponent {
  readonly depositPercentage = input.required<number>();
  /** Plazo de entrega, ej. "15 a 20 días" */
  readonly deliveryDays = input.required<string>();
}
