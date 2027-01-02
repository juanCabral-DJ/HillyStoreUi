import {
  AdminProductDto,
  Audience,
  CategoryDto,
  CreateProductRequest,
  ProductImageDto,
  UpsertProductSizeInput,
} from '../../../../../shared/contracts';
import { fitsAudience } from '../../../../../shared/utils';
import { EMPTY_PHOTOS, PhotoChanges } from './product-photos';

// Límites del backend
const MAX_PRICE = 99_999_999.99;
export const MAX_NAME = 180;
const DEFAULT_SIZES = ['S', 'M', 'L'];

/** Lo que se escribe en el formulario de una prenda. */
export interface ProductDraft {
  name: string;
  description: string;
  price: number | null;
  audience: Audience;
  categoryId: number | null;
  isAvailable: boolean;
  isFeatured: boolean;
  sizes: UpsertProductSizeInput[];
  /** Talla escrita a mano que aún no se agregó */
  customSize: string;
  photos: PhotoChanges;
}

/** La prenda guardada, en lo que afecta al formulario */
export interface SavedProduct {
  audience: Audience;
  categoryId: number;
  images: ProductImageDto[];
}

export const EMPTY_PRODUCT_DRAFT: ProductDraft = {
  name: '',
  description: '',
  price: null,
  audience: 'Mujeres',
  categoryId: null,
  isAvailable: true,
  isFeatured: false,
  sizes: [],
  customSize: '',
  photos: EMPTY_PHOTOS,
};

/** Prenda nueva con la primera categoría que le sirve */
export function newProductDraft(categories: readonly CategoryDto[]): ProductDraft {
  const [first] = categoriesFor(EMPTY_PRODUCT_DRAFT.audience, categories, null);
  return withCategory(EMPTY_PRODUCT_DRAFT, first?.id ?? null, categories);
}

export function toProductDraft(product: AdminProductDto): ProductDraft {
  return {
    name: product.name,
    description: product.description ?? '',
    price: product.price,
    audience: product.audience,
    categoryId: product.categoryId,
    isAvailable: product.isAvailable,
    isFeatured: product.isFeatured,
    sizes: product.sizes.map(({ label, inStock }) => ({ label, inStock })),
    customSize: '',
    photos: EMPTY_PHOTOS,
  };
}

/** Categorías del público elegido; al editar se conserva la que la prenda ya tenía */
export function categoriesFor(
  audience: Audience,
  categories: readonly CategoryDto[],
  saved: SavedProduct | null,
): CategoryDto[] {
  const currentId = saved?.audience === audience ? saved.categoryId : null;
  return categories.filter((c) => fitsAudience(c, audience) || c.id === currentId);
}

export function categoryUsesSizes(id: number | null, categories: readonly CategoryDto[]): boolean {
  return categories.find((c) => c.id === id)?.usesSizes ?? true;
}

export function withAudience(
  draft: ProductDraft,
  audience: Audience,
  categories: readonly CategoryDto[],
  saved: SavedProduct | null,
): ProductDraft {
  // Sin elegir otra por su cuenta: la prenda acabaría en una categoría equivocada
  const fits = categoriesFor(audience, categories, saved).some((c) => c.id === draft.categoryId);
  return { ...draft, audience, categoryId: fits ? draft.categoryId : null };
}

export function withCategory(
  draft: ProductDraft,
  categoryId: number | null,
  categories: readonly CategoryDto[],
): ProductDraft {
  const needsSizes = categoryUsesSizes(categoryId, categories) && draft.sizes.length === 0;
  return {
    ...draft,
    categoryId,
    sizes: needsSizes ? DEFAULT_SIZES.map((label) => ({ label, inStock: true })) : draft.sizes,
  };
}

/** Primer problema del borrador, o null si se puede guardar */
export function validateProduct({ name, price, categoryId }: ProductDraft): string | null {
  const length = name.trim().length;
  if (length === 0 || length > MAX_NAME) {
    return `Escribe el nombre de la prenda (máximo ${MAX_NAME} caracteres).`;
  }
  if (price === null || !(price > 0) || price > MAX_PRICE) {
    return 'Escribe un precio mayor que cero.';
  }
  return categoryId === null ? 'Elige una categoría.' : null;
}

/** Petición para guardar. Llamar solo si `validateProduct` no encontró problemas. */
export function toProductRequest(
  draft: ProductDraft,
  categories: readonly CategoryDto[],
): CreateProductRequest {
  return {
    name: draft.name.trim(),
    description: draft.description.trim() || null,
    price: draft.price!,
    audience: draft.audience,
    categoryId: draft.categoryId!,
    isAvailable: draft.isAvailable,
    isFeatured: draft.isFeatured,
    sizes: categoryUsesSizes(draft.categoryId, categories) ? draft.sizes : [],
  };
}
