import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AnimateOnScroll } from 'primeng/animateonscroll';
import { DEFAULT_STORE_SETTINGS, SettingsService } from '../../../../core/settings';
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

  onAskLocationWhatsApp(): void {
    this.whatsapp.openGeneralInquiry(
      '¡Hola HillyStore! Me gustaría que me envíen la ubicación exacta de la tienda en Baní para pasar a visitarlos.',
    );
  }
}
