import { UpsertProductSizeInput } from '../../../../../shared/contracts';
import { normalizeSize } from '../../../../../shared/utils';

type Sizes = UpsertProductSizeInput[];

export const hasSize = (sizes: Sizes, label: string) => sizes.some((s) => s.label === label);

/** Agrega la talla o la quita si ya estaba */
export function toggleSize(sizes: Sizes, label: string): Sizes {
  return hasSize(sizes, label)
    ? sizes.filter((s) => s.label !== label)
    : [...sizes, { label, inStock: true }];
}

export function toggleSizeStock(sizes: Sizes, label: string): Sizes {
  return sizes.map((s) => (s.label === label ? { ...s, inStock: !s.inStock } : s));
}

/** Agrega una talla escrita a mano; la ignora si está vacía o repetida */
export function addCustomSize(sizes: Sizes, text: string): Sizes {
  const label = normalizeSize(text);
  return label && !hasSize(sizes, label) ? toggleSize(sizes, label) : sizes;
}
