import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlatformService } from '../../../../core/platform';
import { SeoService } from '../../../../core/seo';
import { SettingsService } from '../../../../core/settings';
import { WhatsappService } from '../../../../core/whatsapp';
import { SheinFormItem } from '../../../../shared/contracts';
import { STANDARD_SIZES } from '../../../../shared/utils';
import {
  DRAFT_KEY,
  MAX_QUANTITY,
  SheinDraft,
  clampQuantity,
  findLinks,
  parseDraft,
  parseEntry,
  toHttpUrl,
} from './shein-draft';

const MAX_LINK_CHARS = 32;

@Component({
  selector: 'app-shein-orders',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './shein-orders.component.html',
  styleUrl: './shein-orders.component.scss',
})
export class SheinOrdersComponent {
  private readonly whatsapp = inject(WhatsappService);
  private readonly platform = inject(PlatformService);
  private readonly seo = inject(SeoService);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly settingsService = inject(SettingsService);

  readonly entry = signal('');
  readonly entryError = signal<string | null>(null);
  readonly notice = signal<string | null>(null);
  /** Links pegados que ya estaban en la lista: se pregunta qué hacer con ellos */
  readonly repeated = signal<string[]>([]);

  // Pedido completo (se guarda en este dispositivo)
  readonly items = signal<SheinFormItem[]>([]);
  readonly customerName = signal('');
  readonly generalNotes = signal('');
  protected readonly extrasOpen = signal(false);
  /** Lista previa al último borrado, para poder deshacerlo */
  readonly undoItems = signal<SheinFormItem[] | null>(null);
  private readonly draftRestored = signal(false);

  protected readonly units = computed(() =>
    this.items().reduce((sum, item) => sum + item.quantity, 0),
  );
  /** Las tallas que faltan se marcan solo después de intentar enviar */
  private readonly submitted = signal(false);
  readonly missingSizes = computed(() =>
    this.submitted()
      ? this.items()
          .filter((item) => !item.size)
          .map((item) => item.id)
      : [],
  );

  protected readonly sizes = [...STANDARD_SIZES, 'Única / Otra'];
  protected readonly maxQuantity = MAX_QUANTITY;
  protected readonly toHttpUrl = toHttpUrl;
  private readonly entryInput = viewChild.required<ElementRef<HTMLInputElement>>('entryInput');

  constructor() {
    effect(() => {
      const deposit = this.settingsService.depositPercentage();
      this.seo.setPageSeo({
        title: `Pedidos por Encargo de Shein a Baní (${deposit}% Anticipo) | HillyStore`,
        description: `Pide ropa y accesorios de Shein sin tarjeta internacional ni casillero. Entrega en Baní en ${this.settingsService.sheinDaysRange()} con solo ${deposit}% de anticipo.`,
        canonicalPath: '/pedidos-shein',
      });
    });

    // Tras hidratar: el servidor no conoce el borrador y el HTML debe coincidir
    afterNextRender(() => this.restoreDraft());
    effect(() => {
      const draft: SheinDraft = {
        items: this.items(),
        customerName: this.customerName(),
        generalNotes: this.generalNotes(),
      };
      if (this.draftRestored()) {
        this.platform.setStorageItem(DRAFT_KEY, JSON.stringify(draft));
      }
    });
  }

  private restoreDraft(): void {
    const draft = parseDraft(this.platform.getStorageItem(DRAFT_KEY));
    if (draft) {
      this.items.set(draft.items);
      this.customerName.set(draft.customerName);
      this.generalNotes.set(draft.generalNotes);
      this.extrasOpen.set(Boolean(draft.customerName || draft.generalNotes));
    }
    this.draftRestored.set(true);
  }

  /** Un link pegado entra directo; cualquier otro texto se queda en el campo */
  protected onPaste(event: ClipboardEvent): void {
    const links = findLinks(event.clipboardData?.getData('text') ?? '');
    if (links.length === 0) return;
    event.preventDefault();
    this.addLinks(links);
  }

  async pasteFromClipboard(): Promise<void> {
    const text = await this.platform.readClipboard();
    const links = findLinks(text ?? '');
    if (links.length > 0) {
      this.addLinks(links);
      return;
    }
    this.entryError.set(
      text === null
        ? 'Mantén pulsado el campo y elige "Pegar".'
        : 'No tienes ningún link copiado. Cópialo en Shein y vuelve aquí.',
    );
    this.entryInput().nativeElement.focus();
  }

  /** Agrega lo escrito a mano. Devuelve false si no hay nada */
  addEntry(): boolean {
    const links = parseEntry(this.entry());
    if (links.length === 0) {
      this.entryError.set('Pega el link o escribe el código de la prenda.');
      return false;
    }
    this.addLinks(links);
    return true;
  }

  addLinks(links: string[]): void {
    const current = new Set(this.items().map((item) => item.link));
    const fresh = links.filter((link) => !current.has(link));
    this.repeated.set(links.filter((link) => current.has(link)));
    this.entry.set('');
    this.entryError.set(null);
    this.notice.set(null);
    this.append(fresh);
  }

  /** Mismo link en otra talla: va como prenda aparte */
  addRepeatedAsNew(): void {
    this.append(this.repeated());
    this.repeated.set([]);
  }

  addRepeatedUnits(): void {
    for (const link of this.repeated()) {
      const item = this.items().find((i) => i.link === link);
      if (item) this.update(item.id, { quantity: item.quantity + 1 });
    }
    this.repeated.set([]);
    this.notice.set('Cantidad actualizada.');
  }

  update(id: string, changes: Partial<Pick<SheinFormItem, 'size' | 'quantity' | 'notes'>>): void {
    this.items.update((items) =>
      items.map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, ...changes };
        return { ...next, quantity: clampQuantity(next.quantity) };
      }),
    );
    this.notice.set(null);
    // Deshacer devolvería la lista anterior y borraría este cambio
    this.undoItems.set(null);
  }

  removeItem(id: string): void {
    this.remove((item) => item.id !== id);
  }

  clearAllItems(): void {
    this.remove(() => false);
  }

  undoRemoval(): void {
    const previous = this.undoItems();
    if (previous) this.items.set(previous);
    this.undoItems.set(null);
  }

  getShortLink(link: string): string {
    const url = toHttpUrl(link);
    const label = url ? url.replace(/^https?:\/\/(www\.)?/, '') : link;
    return label.length > MAX_LINK_CHARS ? `${label.slice(0, MAX_LINK_CHARS - 1)}…` : label;
  }

  onSubmitOrder(): void {
    // Un código escrito pero sin agregar también cuenta
    if (this.entry().trim()) this.addEntry();
    if (this.items().length === 0) {
      this.entryError.set('Agrega al menos una prenda antes de enviar.');
      return;
    }

    this.submitted.set(true);
    const [firstMissing] = this.missingSizes();
    if (firstMissing) {
      this.reveal(firstMissing, true);
      return;
    }

    this.whatsapp.openSheinOrder({
      customerName: this.customerName(),
      items: this.items(),
      generalNotes: this.generalNotes(),
    });
  }

  private append(links: string[]): void {
    if (links.length === 0) return;
    const added = links.map((link): SheinFormItem => ({
      id: `shein-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      link,
      size: '',
      quantity: 1,
    }));
    this.items.update((items) => [...items, ...added]);
    this.undoItems.set(null);
    this.submitted.set(false);
    this.notice.set(
      added.length === 1
        ? 'Prenda agregada. Elige su talla.'
        : `${added.length} prendas agregadas. Elige sus tallas.`,
    );
    this.reveal(added[0].id);
  }

  private remove(keep: (item: SheinFormItem) => boolean): void {
    this.undoItems.set(this.items());
    this.items.update((items) => items.filter(keep));
    this.notice.set(null);
    this.repeated.set([]);
  }

  /** Lleva a una prenda de la lista cuando ya está pintada */
  private reveal(id: string, focusSize = false): void {
    afterNextRender(
      () => {
        const row = this.host.nativeElement.querySelector<HTMLElement>(`[data-item="${id}"]`);
        row?.scrollIntoView({ block: focusSize ? 'center' : 'nearest' });
        if (focusSize) row?.querySelector('select')?.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }

  onAskGeneralInquiry(): void {
    this.whatsapp.openGeneralInquiry(
      '¡Hola HillyStore! Tengo una duda sobre cómo hacer mi pedido de Shein.',
    );
  }
}
