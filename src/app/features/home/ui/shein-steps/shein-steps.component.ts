import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnimateOnScroll } from 'primeng/animateonscroll';
import { DeliveryPaymentFeature } from '../../../../shared/contracts';

/** Cómo pedir de Shein, pagos y entregas. */
@Component({
  selector: 'app-shein-steps',
  imports: [RouterLink, AnimateOnScroll],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shein-steps.component.html',
  styleUrl: './shein-steps.component.scss',
})
export class SheinStepsComponent {
  readonly depositPercentage = input.required<number>();
  /** Plazo de entrega, ej. "15 a 20 días" */
  readonly deliveryDays = input.required<string>();
  /** Pidió el número de cuenta */
  readonly paymentAsked = output<void>();

  protected readonly steps = computed(() => [
    {
      num: '01',
      title: 'Elige en Shein',
      desc: 'Busca lo que te guste y copia el enlace de cada prenda.',
      icon: 'pi pi-search',
    },
    {
      num: '02',
      title: 'Envíanos tus links',
      desc: 'Con el formulario o por WhatsApp. Te cotizamos en pesos (RD$).',
      icon: 'pi pi-comments',
    },
    {
      num: '03',
      title: `Reserva con el ${this.depositPercentage()}%`,
      desc: 'Por transferencia o en efectivo en la tienda, y ordenamos tu paquete.',
      icon: 'pi pi-wallet',
    },
    {
      num: '04',
      title: 'Recibe y paga el resto',
      desc: 'Al retirarlo en la tienda o al recibirlo en tu puerta.',
      icon: 'pi pi-box',
    },
  ]);

  // El anticipo y los plazos ya se explican en los pasos; dirección y horario, en Visítanos
  protected readonly delivery: DeliveryPaymentFeature[] = [
    {
      id: 'pagos',
      icon: 'pi pi-wallet',
      title: 'Efectivo o transferencia',
      description: 'Banreservas, Banco Popular o BHD, siempre en pesos.',
    },
    {
      id: 'retiro',
      icon: 'pi pi-shop',
      title: 'Retiro gratis en la tienda',
      description: 'Pruébate la ropa o recoge tu paquete sin costo.',
    },
    {
      id: 'envio',
      icon: 'pi pi-truck',
      title: 'Envío a domicilio en Baní',
      description: 'A tu casa o trabajo. Lo que está en stock, el mismo día.',
    },
  ];
}
