import { SheinFormItem } from '../../../../../shared/contracts';

export const DRAFT_KEY = 'hilly-shein-draft';

export interface SheinDraft {
  items: SheinFormItem[];
  customerName: string;
  generalNotes: string;
}

const text = (value: unknown) => (typeof value === 'string' ? value : '');

export const MAX_QUANTITY = 20;

/** Cantidad entera entre 1 y el máximo; cualquier otra cosa cuenta como 1 */
export function clampQuantity(value: unknown): number {
  return Number.isInteger(value) ? Math.min(Math.max(value as number, 1), MAX_QUANTITY) : 1;
}

function toItem(value: unknown): SheinFormItem[] {
  const item = value as Partial<SheinFormItem> | null;
  if (!item || !text(item.id) || !text(item.link)) return [];
  return [
    {
      id: text(item.id),
      link: text(item.link),
      size: text(item.size),
      quantity: clampQuantity(item.quantity),
      notes: text(item.notes) || undefined,
    },
  ];
}

/** Lee el borrador guardado; descarta lo que esté dañado en lugar de romper la página. */
export function parseDraft(raw: string | null): SheinDraft | null {
  if (!raw) return null;
  let data: Partial<SheinDraft> | null;
  try {
    data = JSON.parse(raw) as Partial<SheinDraft> | null;
  } catch {
    return null; // borrador ilegible: se empieza de cero
  }
  if (!data || typeof data !== 'object') return null;
  return {
    items: Array.isArray(data.items) ? data.items.flatMap(toItem) : [],
    customerName: text(data.customerName),
    generalNotes: text(data.generalNotes),
  };
}

/** Links dentro de un texto, sin repetir: la app de Shein copia frases junto al enlace. */
export function findLinks(input: string): string[] {
  const links = input.match(/https?:\/\/[^\s<>"]+/gi) ?? [];
  return [...new Set(links.map((link) => link.replace(/[.,;)\]]+$/, '')))];
}

/** Lo escrito a mano: sus links o, si no hay ninguno, el código tal cual. */
export function parseEntry(input: string): string[] {
  const links = findLinks(input);
  const code = input.trim();
  return links.length > 0 || !code ? links : [code];
}

/** URL segura para un `href`, o null si es un código o cualquier otro texto. */
export function toHttpUrl(link: string): string | null {
  if (!URL.canParse(link)) return null;
  const url = new URL(link);
  return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
}

const MAX_LINK_CHARS = 32;

/** El link sin protocolo y recortado, para leerlo en la lista */
export function shortLink(link: string): string {
  const url = toHttpUrl(link);
  const label = url ? url.replace(/^https?:\/\/(www\.)?/, '') : link;
  return label.length > MAX_LINK_CHARS ? `${label.slice(0, MAX_LINK_CHARS - 1)}…` : label;
}
