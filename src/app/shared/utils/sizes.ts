/** Tallas habituales: las ofrece el panel y las filtra el catálogo. */
export const STANDARD_SIZES: readonly string[] = [
  'XS',
  'S',
  'M',
  'L',
  'XL',
  'XXL',
  '28',
  '30',
  '32',
  '34',
  '36',
];

export const MAX_SIZE_LENGTH = 30; // límite del backend

/** ' 2xl ' → '2XL', igual que la guarda el backend. */
export const normalizeSize = (raw: string): string => raw.trim().toUpperCase();
