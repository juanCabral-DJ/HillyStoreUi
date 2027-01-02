import { Audience, CategoryDto } from '../../../../../shared/contracts';
import { STANDARD_SIZES, fitsAudience } from '../../../../../shared/utils';
import { CatalogFilters } from './catalog-filters';

const AUDIENCES: readonly Audience[] = ['Mujeres', 'Hombres'];

/** Parámetros de la URL que filtran el catálogo */
export type FilterParam = 'publico' | 'categoria' | 'talla' | 'ofertas' | 'buscar';

/** Un grupo del panel de filtros */
export interface FilterGroup {
  param: FilterParam;
  label: string;
  value: string | null;
  /** `null` es la opción que quita el filtro */
  options: Array<{ value: string | null; label: string }>;
  /** Las tallas se ven como botones pequeños; el resto, como lista */
  compact: boolean;
}

/** Filtro aplicado que se puede quitar */
export interface ActiveFilter {
  param: FilterParam;
  label: string;
}

/** Los grupos del panel. La talla se oculta en categorías que no la usan (colonias...) */
export function buildFilterGroups(
  { audience, category, size }: CatalogFilters,
  categories: readonly CategoryDto[],
): FilterGroup[] {
  const offered = categories.filter((c) => !audience || fitsAudience(c, audience));
  const groups: FilterGroup[] = [
    {
      param: 'publico',
      label: 'Para',
      value: audience,
      options: [
        { value: null, label: 'Mujeres y hombres' },
        ...AUDIENCES.map((name) => ({ value: name, label: name })),
      ],
      compact: false,
    },
    {
      param: 'categoria',
      label: 'Tipo de ropa',
      value: category,
      options: [
        { value: null, label: 'Toda la ropa' },
        ...offered.map((c) => ({ value: c.slug, label: c.name })),
      ],
      compact: false,
    },
  ];
  const usesSizes = categories.find((c) => c.slug === category)?.usesSizes !== false;
  if (size || usesSizes) {
    groups.push({
      param: 'talla',
      label: 'Talla',
      value: size,
      options: STANDARD_SIZES.map((name) => ({ value: name, label: name })),
      compact: true,
    });
  }
  return groups;
}

export function activeFilters(filters: CatalogFilters, categoryName?: string): ActiveFilter[] {
  const { audience, category, size, onOffer, search } = filters;
  const active: Array<ActiveFilter | false> = [
    search !== '' && { param: 'buscar', label: search },
    audience !== null && { param: 'publico', label: audience },
    category !== null && { param: 'categoria', label: categoryName ?? category },
    size !== null && { param: 'talla', label: `Talla ${size}` },
    onOffer && { param: 'ofertas', label: 'Ofertas' },
  ];
  return active.filter((filter) => filter !== false);
}
