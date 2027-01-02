import { Injectable, afterNextRender, computed, effect, inject, signal } from '@angular/core';
import { SheinFormItem } from '../../../../../shared/contracts';
import { clampQuantity, findLinks, parseEntry } from './shein-draft';
import { SheinDraftStorage } from './shein-draft.storage';

/** Prenda de la lista que hay que poner a la vista */
export interface RevealTarget {
  id: string;
  /** Además, deja listo su selector de talla */
  focusSize: boolean;
}

export type SheinItemChanges = Partial<Pick<SheinFormItem, 'size' | 'quantity' | 'notes'>>;

/** Pedido de Shein en curso: prendas, datos opcionales y avisos. Se guarda en este dispositivo. */
@Injectable()
export class SheinOrderStore {
  private readonly storage = inject(SheinDraftStorage);

  /** Lo que se está escribiendo en el campo del link */
  readonly entry = signal('');
  readonly entryError = signal<string | null>(null);
  readonly notice = signal<string | null>(null);
  /** Links pegados que ya estaban en la lista: se pregunta qué hacer con ellos */
  readonly repeated = signal<string[]>([]);

  readonly items = signal<SheinFormItem[]>([]);
  readonly customerName = signal('');
  readonly generalNotes = signal('');
  /** El borrador recuperado traía nombre o nota */
  readonly extrasOpen = signal(false);
  /** Lista previa al último borrado, para poder deshacerlo */
  readonly undoItems = signal<SheinFormItem[] | null>(null);
  readonly reveal = signal<RevealTarget | null>(null);
  private readonly draftRestored = signal(false);
  /** Link pegado en otra página: se agrega cuando ya está el borrador */
  private initialEntry = '';

  readonly units = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  /** Las tallas que faltan se marcan solo después de intentar enviar */
  private readonly submitted = signal(false);
  readonly missingSizes = computed(() =>
    this.submitted()
      ? this.items()
          .filter((item) => !item.size)
          .map((item) => item.id)
      : [],
  );

  constructor() {
    // Tras hidratar: el servidor no conoce el borrador y el HTML debe coincidir
    afterNextRender(() => this.restoreDraft());
    effect(() => {
      const draft = {
        items: this.items(),
        customerName: this.customerName(),
        generalNotes: this.generalNotes(),
      };
      if (this.draftRestored()) this.storage.write(draft);
    });
  }

  /** Lo que se pegó en otra página. Si no trae ningún link queda escrito en el campo. */
  startWith(text: string): void {
    this.initialEntry = text;
  }

  /** Agrega lo escrito a mano */
  addEntry(): void {
    const links = parseEntry(this.entry());
    if (links.length > 0) {
      this.addLinks(links);
    } else {
      this.entryError.set('Pega el link o escribe el código de la prenda.');
    }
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

  update(id: string, changes: SheinItemChanges): void {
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

  /** Revisa el pedido antes de enviarlo. Si falta algo lo señala y devuelve false. */
  readyToSend(): boolean {
    // Un código escrito pero sin agregar también cuenta
    if (this.entry().trim()) this.addEntry();
    if (this.items().length === 0) {
      this.entryError.set('Agrega al menos una prenda antes de enviar.');
      return false;
    }

    this.submitted.set(true);
    const [firstMissing] = this.missingSizes();
    if (!firstMissing) return true;
    this.reveal.set({ id: firstMissing, focusSize: true });
    return false;
  }

  private restoreDraft(): void {
    const draft = this.storage.read();
    if (draft) {
      this.items.set(draft.items);
      this.customerName.set(draft.customerName);
      this.generalNotes.set(draft.generalNotes);
      this.extrasOpen.set(Boolean(draft.customerName || draft.generalNotes));
    }
    this.draftRestored.set(true);

    const links = findLinks(this.initialEntry);
    if (links.length > 0) this.addLinks(links);
    else this.entry.set(this.initialEntry);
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
    this.reveal.set({ id: added[0].id, focusSize: false });
  }

  private remove(keep: (item: SheinFormItem) => boolean): void {
    this.undoItems.set(this.items());
    this.items.update((items) => items.filter(keep));
    this.notice.set(null);
    this.repeated.set([]);
  }
}
