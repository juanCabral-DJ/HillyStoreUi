const formatter = new Intl.NumberFormat('es-DO', { maximumFractionDigits: 0 });

/** 1500 → 'RD$ 1,500' */
export const formatPrice = (price: number): string => `RD$ ${formatter.format(price)}`;

/** '2027-01-06' → '6 de enero'. En UTC: es un día del calendario, no un instante. */
export function formatDay(date: string): string | null {
  const day = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(day.getTime())) return null;
  return day.toLocaleDateString('es-DO', { day: 'numeric', month: 'long', timeZone: 'UTC' });
}
