import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnimateOnScroll } from 'primeng/animateonscroll';

/** Los cuatro pasos de un encargo de Shein. */
@Component({
  selector: 'app-shein-steps',
  imports: [AnimateOnScroll, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shein-steps.component.html',
  styleUrl: './shein-steps.component.scss',
})
export class SheinStepsComponent {
  readonly depositPercentage = input.required<number>();
  /** Plazo de entrega, ej. "15 a 20 días" */
  readonly deliveryDays = input.required<string>();

  protected readonly steps = computed(() => [
    {
      title: 'Pega los links',
      text: 'Copia el enlace de cada prenda en la app de Shein y elige tu talla.',
    },
    {
      title: 'Recibe el total',
      text: 'Te respondemos por WhatsApp con el precio final en pesos.',
    },
    {
      title: `Aparta con el ${this.depositPercentage()}%`,
      text: 'En efectivo en la tienda o por transferencia.',
    },
    {
      title: 'Recoge y paga el resto',
      text: `Llega en ${this.deliveryDays()}. Retírala gratis o te la llevamos en Baní.`,
    },
  ]);
}
