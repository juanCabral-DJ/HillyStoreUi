import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnimateOnScroll } from 'primeng/animateonscroll';
import { SettingsService, WhatsappService } from '../../../../core';
import { DeliveryPaymentFeature } from '../../../../shared/contracts';

@Component({
  selector: 'app-shein-steps',
  standalone: true,
  imports: [RouterLink, AnimateOnScroll],
  templateUrl: './shein-steps.component.html',
  styleUrl: './shein-steps.component.scss',
})
export class SheinStepsComponent {
  protected readonly settingsService = inject(SettingsService);
  protected readonly settings = this.settingsService.settings;
  private readonly whatsapp = inject(WhatsappService);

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
      title: `Reserva con el ${this.settings().depositPercentage}%`,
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

  protected onConsultPayment(): void {
    this.whatsapp.openGeneralInquiry(
      '¡Hola HillyStore! Me gustaría consultar los números de cuenta para transferencias y detalles de entregas en Baní.',
    );
  }
}
