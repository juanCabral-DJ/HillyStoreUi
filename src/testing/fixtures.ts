import { ApiError, ProductDetailDto, ProductListItemDto } from '../app/shared/contracts';

export const listItem = (over: Partial<ProductListItemDto> = {}): ProductListItemDto => ({
  id: 1,
  name: 'Vestido Midi',
  slug: 'vestido-midi',
  price: 1500,
  audience: 'Mujeres',
  isAvailable: true,
  isFeatured: true,
  categoryId: 1,
  categoryName: 'Vestidos',
  categorySlug: 'vestidos',
  usesSizes: true,
  primaryImageUrl: null,
  availableSizes: ['S', 'M'],
  ...over,
});

export const detail = (over: Partial<ProductDetailDto> = {}): ProductDetailDto => ({
  id: 1,
  name: 'Vestido Midi',
  slug: 'vestido-midi',
  description: null,
  price: 1500,
  audience: 'Mujeres',
  isAvailable: true,
  isFeatured: true,
  categoryId: 1,
  categoryName: 'Vestidos',
  categorySlug: 'vestidos',
  usesSizes: true,
  sizes: [
    { id: 1, label: 'S', inStock: true },
    { id: 2, label: 'M', inStock: true },
  ],
  images: [],
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  ...over,
});

export const pageOf = <T>(items: T[], over: { page?: number; totalPages?: number } = {}) => ({
  items,
  page: 1,
  pageSize: 12,
  totalCount: items.length,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
  ...over,
});

export const apiError = (status: number, message = 'Fallo del servidor'): ApiError => ({
  status,
  code: 'TEST',
  message,
});

/** jsdom no implementa estas APIs, que usan PlatformService y las animaciones de PrimeNG */
export function stubBrowserApis(): void {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
  Element.prototype.scrollIntoView = () => undefined;
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    },
  );
}
