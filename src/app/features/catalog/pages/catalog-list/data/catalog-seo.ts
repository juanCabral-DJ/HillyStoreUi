import { CatalogFilters } from './catalog-filters';

/** Título y descripción del catálogo según los filtros elegidos */
export function catalogSeo({ audience, category }: CatalogFilters, categoryName?: string) {
  const subject = [categoryName ?? 'Ropa', audience && `para ${audience}`]
    .filter(Boolean)
    .join(' ');
  return {
    title:
      categoryName || audience
        ? `${subject} en Stock en Baní | HillyStore`
        : 'Catálogo de Ropa en Stock en Baní · Mujeres y Hombres | HillyStore',
    description: categoryName
      ? `Explora ${categoryName.toLowerCase()} en stock disponibles hoy mismo en Baní, Peravia. Entrega inmediata y pedidos fáciles por WhatsApp con HillyStore.`
      : 'Explora las prendas en stock disponibles hoy en Baní: vestidos, camisas de lino, polos, jeans, accesorios y colonias. Pide fácil por WhatsApp.',
    canonicalPath: categoryName
      ? `/catalogo?categoria=${encodeURIComponent(category ?? '')}`
      : '/catalogo',
  };
}
