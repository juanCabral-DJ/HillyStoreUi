import { Audience, CategoryDto, UpsertCategoryRequest } from '../../../../../shared/contracts';

/** Lo que se escribe en el formulario de una categoría. */
export interface CategoryDraft {
  name: string;
  audience: Audience | null;
  usesSizes: boolean;
  sortOrder: number | null;
  isActive: boolean;
  file: File | null;
  imageRemoved: boolean;
}

/** Borrador de una categoría existente, o de una nueva en la posición `nextOrder` */
export function toCategoryDraft(category: CategoryDto | null, nextOrder: number): CategoryDraft {
  return {
    name: category?.name ?? '',
    audience: category?.audience ?? null,
    usesSizes: category?.usesSizes ?? true,
    sortOrder: category?.sortOrder ?? nextOrder,
    isActive: category?.isActive ?? true,
    file: null,
    imageRemoved: false,
  };
}

/** Primer problema del borrador, o null si se puede guardar */
export function validateCategory(draft: CategoryDraft): string | null {
  return draft.name.trim() ? null : 'Escribe el nombre de la categoría.';
}

export function toCategoryRequest(
  draft: CategoryDraft,
  editing: CategoryDto | null,
): UpsertCategoryRequest {
  return {
    name: draft.name.trim(),
    // Sin slug el servidor lo recalcula con el nombre y rompería los enlaces ya compartidos
    ...(editing ? { slug: editing.slug } : {}),
    audience: draft.audience,
    usesSizes: draft.usesSizes,
    sortOrder: draft.sortOrder ?? 0,
    isActive: draft.isActive,
    // Vacío quita la foto; si se omite, el servidor conserva la que tiene
    ...(draft.imageRemoved && !draft.file ? { imageUrl: '' } : {}),
  };
}
