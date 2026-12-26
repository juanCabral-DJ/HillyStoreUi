const formatter = new Intl.NumberFormat('es-DO', { maximumFractionDigits: 0 });

/** 1500 → 'RD$ 1,500' */
export const formatPrice = (price: number): string => `RD$ ${formatter.format(price)}`;
