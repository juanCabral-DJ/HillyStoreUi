import { Component, effect, inject, viewChild } from '@angular/core';
import { PlatformService } from '../../../../core/platform';
import { SeoService } from '../../../../core/seo';
import { SettingsService } from '../../../../core/settings';
import { SheinEntryService } from '../../../../core/shein';
import { WhatsappService } from '../../../../core/whatsapp';
import { findLinks } from './data/shein-draft';
import { SheinOrderStore } from './data/shein-order.store';
import { SheinExtrasComponent } from './ui/shein-extras.component';
import { SheinHeroComponent } from './ui/shein-hero.component';
import { SheinItemListComponent } from './ui/shein-item-list.component';
import { SheinLinkEntryComponent } from './ui/shein-link-entry.component';
import { SheinNoteComponent } from './ui/shein-note.component';
import { SheinSendBarComponent } from './ui/shein-send-bar.component';

/** Página del pedido de Shein: conecta el pedido con las piezas visuales, el portapapeles y WhatsApp. */
@Component({
  selector: 'app-shein-orders',
  imports: [
    SheinExtrasComponent,
    SheinHeroComponent,
    SheinItemListComponent,
    SheinLinkEntryComponent,
    SheinNoteComponent,
    SheinSendBarComponent,
  ],
  providers: [SheinOrderStore],
  templateUrl: './shein-orders.component.html',
  styleUrl: './shein-orders.component.scss',
})
export class SheinOrdersComponent {
  protected readonly store = inject(SheinOrderStore);
  protected readonly settings = inject(SettingsService);
  private readonly whatsapp = inject(WhatsappService);
  private readonly platform = inject(PlatformService);
  private readonly linkEntry = viewChild.required(SheinLinkEntryComponent);

  constructor() {
    this.store.startWith(inject(SheinEntryService).received());
    const seo = inject(SeoService);
    effect(() => {
      const deposit = this.settings.depositPercentage();
      seo.setPageSeo({
        title: `Pedidos por Encargo de Shein a Baní (${deposit}% Anticipo) | HillyStore`,
        description: `Pide ropa y accesorios de Shein sin tarjeta internacional ni casillero. Entrega en Baní en ${this.settings.sheinDaysRange()} con solo ${deposit}% de anticipo.`,
        canonicalPath: '/pedidos-shein',
      });
    });
  }

  async pasteFromClipboard(): Promise<void> {
    const text = await this.platform.readClipboard();
    const links = findLinks(text ?? '');
    if (links.length > 0) {
      this.store.addLinks(links);
      return;
    }
    this.store.entryError.set(
      text === null
        ? 'Mantén pulsado el campo y elige "Pegar".'
        : 'No tienes ningún link copiado. Cópialo en Shein y vuelve aquí.',
    );
    this.linkEntry().focus();
  }

  send(): void {
    if (!this.store.readyToSend()) return;
    this.whatsapp.openSheinOrder({
      customerName: this.store.customerName(),
      items: this.store.items(),
      generalNotes: this.store.generalNotes(),
    });
  }

  protected askQuestion(): void {
    this.whatsapp.openGeneralInquiry(
      '¡Hola HillyStore! Tengo una duda sobre cómo hacer mi pedido de Shein.',
    );
  }
}
