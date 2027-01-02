import { Audience, CategoryDto } from '../../../../../shared/contracts';
import { STANDARD_SIZES } from '../../../../../shared/utils';
import { CatalogFilters } from './catalog-filters';

const AUDIENCES: readonly Audience[] = ['Mujeres', 'Hombres'];

export type FilterParam = 'publico' | 'categoria' | 'talla';

/** Un desplegable del catálogo */
export interface FilterSelect {
  param: FilterParam;
  label: string;
  /** Opción que quita el filtro */
  all: string;
  value: string | null;
  /** Lo que se lee con el desplegable cerrado */
  text: string;
  options: Array<{ value: string; label: string }>;
}

const toOption = (value: string) => ({ value, label: value });

/** Los tres desplegables. La talla se oculta en categorías que no la usan (colonias...) */
export function buildFilterSelects(
  { audience, category, size }: CatalogFilters,
  categories: readonly CategoryDto[],
): FilterSelect[] {
  const selected = categories.find((c) => c.slug === category);
  const selects: FilterSelect[] = [
    {
      param: 'publico',
      label: 'Público',
      all: 'Mujeres y hombres',
      value: audience,
      text: audience ?? 'Público',
      options: AUDIENCES.map(toOption),
    },
    {
      param: 'categoria',
      label: 'Categoría',
      all: 'Todas las categorías',
      value: category,
      text: selected?.name ?? 'Categoría',
      options: categories.map((c) => ({ value: c.slug, label: c.name })),
    },
  ];
  if (size || selected?.usesSizes !== false) {
    selects.push({
      param: 'talla',
      label: 'Talla',
      all: 'Todas las tallas',
      value: size,
      text: size ? `Talla ${size}` : 'Talla',
      options: STANDARD_SIZES.map(toOption),
    });
  }
  return selects;
}
