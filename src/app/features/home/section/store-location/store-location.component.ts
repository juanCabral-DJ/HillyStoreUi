import { Component, computed, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AnimateOnScroll } from 'primeng/animateonscroll';
import { SettingsService } from '../../../../core/settings';
import { WhatsappService } from '../../../../core/whatsapp';

@Component({
  selector: 'app-store-location',
  standalone: true,
  imports: [AnimateOnScroll],
  templateUrl: './store-location.component.html',
  styleUrl: './store-location.component.scss',
})
export class StoreLocationComponent {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly whatsapp = inject(WhatsappService);
  protected readonly settingsService = inject(SettingsService);

  readonly settings = this.settingsService.settings;

  /** Abierto / Cerrado según el horario de Ajustes */
  readonly storeStatus = this.settingsService.storeStatus;

  /** URL del mapa embebido de Google Maps con sanitización segura */
  readonly mapEmbedUrl = computed<SafeResourceUrl>(() => {
    const rawAddress =
      this.settings().address || 'Calle 0001, El Llano, Baní, República Dominicana';
    const query = encodeURIComponent(rawAddress);
    const url = `https://maps.google.com/maps?q=${query}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  /** URL para abrir la ruta en la aplicación de Google Maps / GPS del móvil */
  readonly directionsUrl = computed(() => {
    const rawAddress =
      this.settings().address || 'Calle 0001, El Llano, Baní, República Dominicana';
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(rawAddress)}`;
  });

  onAskLocationWhatsApp(): void {
    this.whatsapp.openGeneralInquiry(
      '¡Hola HillyStore! Me gustaría que me envíen la ubicación exacta de la tienda en Baní para pasar a visitarlos.',
    );
  }
}
