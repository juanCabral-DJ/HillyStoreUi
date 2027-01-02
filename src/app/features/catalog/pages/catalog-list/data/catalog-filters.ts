import { ParamMap } from '@angular/router';
import { Audience, ProductFilterParams } from '../../../../../shared/contracts';

export const PAGE_SIZE = 12;

/** Filtros del catálogo tal como viven en la URL (?publico=&categoria=&talla=&buscar=&pagina=) */
export interface CatalogFilters {
  audience: Audience | null;
  category: string | null;
  size: string | null;
  search: string;
  page: number;
}

export function parseFilters(params: ParamMap): CatalogFilters {
  const audience = params.get('publico');
  const page = Number(params.get('pagina'));
  return {
    audience: audience === 'Mujeres' || audience === 'Hombres' ? audience : null,
    category: params.get('categoria') || null,
    size: params.get('talla') || null,
    search: params.get('buscar')?.trim() ?? '',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export function toApiParams(filters: CatalogFilters): ProductFilterParams {
  return {
    page: filters.page,
    pageSize: PAGE_SIZE,
    isAvailable: true,
    audience: filters.audience ?? undefined,
    category: filters.category ?? undefined,
    size: filters.size ?? undefined,
    search: filters.search || undefined,
  };
}
