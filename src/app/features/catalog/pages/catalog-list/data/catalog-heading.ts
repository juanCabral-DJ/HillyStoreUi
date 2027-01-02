import { Audience } from '../../../../../shared/contracts';
import { CatalogFilters } from './catalog-filters';

const OF_AUDIENCE: Record<Audience, string> = { Mujeres: 'de mujer', Hombres: 'de hombre' };

/** "Ropa de mujer", "Vestidos de mujer", "Ofertas"... según los filtros */
export function catalogHeading(
  { audience, onOffer, search }: CatalogFilters,
  categoryName?: string,
): string {
  if (search) return `Resultados de “${search}”`;
  const subject = categoryName ?? (onOffer ? 'Ofertas' : audience ? 'Ropa' : 'Toda la ropa');
  return audience ? `${subject} ${OF_AUDIENCE[audience]}` : subject;
}

/** "6 prendas en talla M, disponibles hoy en Baní" */
export function catalogCount(total: number, { size }: CatalogFilters): string {
  const one = total === 1;
  const inSize = size ? ` en talla ${size}` : '';
  return `${total} ${one ? 'prenda' : 'prendas'}${inSize}, ${one ? 'disponible' : 'disponibles'} hoy en Baní`;
}

/** Título y consejo cuando no hay ninguna prenda */
export function emptyMessage({ search, size, onOffer }: CatalogFilters): {
  title: string;
  hint: string;
} {
  if (search) {
    return {
      title: `No encontramos “${search}”`,
      hint: size
        ? 'Prueba con otra palabra o quita la talla para ver más prendas.'
        : 'Prueba con otra palabra o mira toda la ropa.',
    };
  }
  if (onOffer) {
    return {
      title: 'Ahora mismo no hay ofertas aquí',
      hint: 'Mira todo lo que tenemos disponible hoy.',
    };
  }
  return {
    title: 'No encontramos prendas con esos filtros',
    hint: 'Quita alguno para ver más prendas.',
  };
}
