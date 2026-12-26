import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { NEVER, Observable, map } from 'rxjs';
import {
  AdminProductDto,
  AuthLoginRequest,
  AuthLoginResponse,
  CategoryDto,
  ChangePasswordRequest,
  CreateProductRequest,
  FaqDto,
  PaginatedResponse,
  ProductDetailDto,
  ProductFilterParams,
  ProductImageDto,
  ProductListItemDto,
  StoreSettingsDto,
  UpdateProductAvailabilityRequest,
  UpdateProductRequest,
  UpdateStoreSettingsRequest,
  UpsertCategoryRequest,
  UpsertFaqRequest,
} from '../../shared/contracts';
import { API_BASE_URL, API_REACHABLE, MEDIA_BASE_URL } from './api.tokens';

/**
 * Cliente HTTP centralizado de HillyStore.
 * Un método por endpoint según los contratos de la sección 6 del plan.
 * Si el servidor no puede alcanzar la API (falta API_URL), las lecturas públicas quedan pendientes
 * y las completa el navegador: nunca se inventan datos.
 */
@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);
  private readonly reachable = inject(API_REACHABLE);
  private readonly baseUrl = inject(API_BASE_URL).replace(/\/+$/, '');
  private readonly mediaBaseUrl = inject(MEDIA_BASE_URL, { optional: true }) ?? '';

  // ==========================================================
  // ENDPOINTS PÚBLICOS
  // ==========================================================

  /** GET /api/products — Catálogo con filtros y paginación (12 por página, máx. 48) */
  getProducts(filters?: ProductFilterParams): Observable<PaginatedResponse<ProductListItemDto>> {
    return this.read<PaginatedResponse<ProductListItemDto>>(`${this.baseUrl}/products`, {
      params: this.toHttpParams(filters),
    }).pipe(
      map((res) => ({
        ...res,
        items: res.items.map((item) => this.normalizeProductListItem(item)),
      })),
    );
  }

  /** GET /api/products/featured — Destacadas del inicio (máx. 8) */
  getFeaturedProducts(): Observable<ProductListItemDto[]> {
    return this.read<ProductListItemDto[]>(`${this.baseUrl}/products/featured`).pipe(
      map((items) => items.map((item) => this.normalizeProductListItem(item))),
    );
  }

  /** GET /api/products/{slug} — Detalle de prenda por slug */
  getProductBySlug(slug: string): Observable<ProductDetailDto> {
    return this.read<ProductDetailDto>(`${this.baseUrl}/products/${encodeURIComponent(slug)}`).pipe(
      map((product) => this.normalizeProductDetail(product)),
    );
  }

  /** GET /api/categories — Categorías activas */
  getCategories(): Observable<CategoryDto[]> {
    return this.read<CategoryDto[]>(`${this.baseUrl}/categories`).pipe(
      map((cats) => (cats || []).map((cat) => this.normalizeCategory(cat))),
    );
  }

  /** GET /api/settings — Ajustes de la tienda */
  getSettings(): Observable<StoreSettingsDto> {
    return this.read<StoreSettingsDto>(`${this.baseUrl}/settings`);
  }

  /** GET /api/faqs — Preguntas frecuentes activas */
  getFaqs(): Observable<FaqDto[]> {
    return this.read<FaqDto[]>(`${this.baseUrl}/faqs`);
  }

  /** POST /api/auth/login — Devuelve el token JWT */
  login(credentials: AuthLoginRequest): Observable<AuthLoginResponse> {
    return this.http.post<AuthLoginResponse>(`${this.baseUrl}/auth/login`, credentials);
  }

  /** POST /api/auth/change-password — Cambia la contraseña del administrador conectado */
  changePassword(payload: ChangePasswordRequest): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/auth/change-password`, payload);
  }

  // ==========================================================
  // ENDPOINTS DE ADMINISTRACIÓN (/api/admin/**)
  // ==========================================================

  /** GET /api/admin/products — Lista de prendas en el panel admin */
  getAdminProducts(filters?: ProductFilterParams): Observable<PaginatedResponse<AdminProductDto>> {
    return this.http
      .get<PaginatedResponse<AdminProductDto>>(`${this.baseUrl}/admin/products`, {
        params: this.toHttpParams(filters),
      })
      .pipe(
        map((res) => ({
          ...res,
          items: res.items.map((item) => this.normalizeProductDetail(item)),
        })),
      );
  }

  /** GET /api/admin/products/{id} — Detalle de prenda para edición */
  getAdminProductById(id: number): Observable<AdminProductDto> {
    return this.http
      .get<AdminProductDto>(`${this.baseUrl}/admin/products/${id}`)
      .pipe(map((product) => this.normalizeProductDetail(product)));
  }

  /** POST /api/admin/products — Crear nueva prenda */
  createProduct(payload: CreateProductRequest): Observable<AdminProductDto> {
    return this.http
      .post<AdminProductDto>(`${this.baseUrl}/admin/products`, payload)
      .pipe(map((product) => this.normalizeProductDetail(product)));
  }

  /** PUT /api/admin/products/{id} — Actualizar prenda existente */
  updateProduct(id: number, payload: UpdateProductRequest): Observable<AdminProductDto> {
    return this.http
      .put<AdminProductDto>(`${this.baseUrl}/admin/products/${id}`, payload)
      .pipe(map((product) => this.normalizeProductDetail(product)));
  }

  /** DELETE /api/admin/products/{id} — Eliminar prenda */
  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/admin/products/${id}`);
  }

  /** PATCH /api/admin/products/{id}/availability — Marcar agotada o disponible */
  setProductAvailability(id: number, isAvailable: boolean): Observable<void> {
    const body: UpdateProductAvailabilityRequest = { isAvailable };
    return this.http.patch<void>(`${this.baseUrl}/admin/products/${id}/availability`, body);
  }

  /** POST /api/admin/products/{id}/images — Subir foto (jpg, png o webp, máx. 10 MB) */
  uploadProductImage(
    productId: number,
    file: File,
    options?: { isPrimary?: boolean },
  ): Observable<ProductImageDto> {
    const formData = new FormData();
    formData.append('file', file);
    if (options?.isPrimary !== undefined) {
      formData.append('isPrimary', String(options.isPrimary));
    }

    return this.http
      .post<ProductImageDto>(`${this.baseUrl}/admin/products/${productId}/images`, formData)
      .pipe(map((img) => this.normalizeProductImage(img)));
  }

  /** PATCH /api/admin/products/{id}/images/{imageId}/primary — Elegir foto principal */
  setPrimaryProductImage(productId: number, imageId: number): Observable<void> {
    return this.http.patch<void>(
      `${this.baseUrl}/admin/products/${productId}/images/${imageId}/primary`,
      {},
    );
  }

  /** DELETE /api/admin/products/{id}/images/{imageId} — Borrar foto */
  deleteProductImage(productId: number, imageId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/admin/products/${productId}/images/${imageId}`);
  }

  /** GET /api/admin/categories — Todas las categorías (activas e inactivas) */
  getAdminCategories(): Observable<CategoryDto[]> {
    return this.http
      .get<CategoryDto[]>(`${this.baseUrl}/admin/categories`)
      .pipe(map((cats) => (cats || []).map((cat) => this.normalizeCategory(cat))));
  }

  /** POST /api/admin/categories — Crear categoría */
  createCategory(payload: UpsertCategoryRequest): Observable<CategoryDto> {
    return this.http
      .post<CategoryDto>(`${this.baseUrl}/admin/categories`, payload)
      .pipe(map((cat) => this.normalizeCategory(cat)));
  }

  /** PUT /api/admin/categories/{id} — Editar categoría */
  updateCategory(id: number, payload: UpsertCategoryRequest): Observable<CategoryDto> {
    return this.http
      .put<CategoryDto>(`${this.baseUrl}/admin/categories/${id}`, payload)
      .pipe(map((cat) => this.normalizeCategory(cat)));
  }

  /** DELETE /api/admin/categories/{id} — Borrar categoría (no se borra si tiene prendas) */
  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/admin/categories/${id}`);
  }

  /** POST /api/admin/categories/{id}/image — Subir foto de categoría */
  uploadCategoryImage(categoryId: number, file: File): Observable<CategoryDto> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http
      .post<CategoryDto>(`${this.baseUrl}/admin/categories/${categoryId}/image`, formData)
      .pipe(map((cat) => this.normalizeCategory(cat)));
  }

  /** GET /api/admin/faqs — Todas las preguntas frecuentes */
  getAdminFaqs(): Observable<FaqDto[]> {
    return this.http.get<FaqDto[]>(`${this.baseUrl}/admin/faqs`);
  }

  /** POST /api/admin/faqs — Crear pregunta frecuente */
  createFaq(payload: UpsertFaqRequest): Observable<FaqDto> {
    return this.http.post<FaqDto>(`${this.baseUrl}/admin/faqs`, payload);
  }

  /** PUT /api/admin/faqs/{id} — Editar pregunta frecuente */
  updateFaq(id: number, payload: UpsertFaqRequest): Observable<FaqDto> {
    return this.http.put<FaqDto>(`${this.baseUrl}/admin/faqs/${id}`, payload);
  }

  /** DELETE /api/admin/faqs/{id} — Borrar pregunta frecuente */
  deleteFaq(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/admin/faqs/${id}`);
  }

  /** PUT /api/admin/settings — Editar ajustes de la tienda */
  updateSettings(payload: UpdateStoreSettingsRequest): Observable<StoreSettingsDto> {
    return this.http.put<StoreSettingsDto>(`${this.baseUrl}/admin/settings`, payload);
  }

  // ==========================================================
  // NORMALIZACIÓN DE MULTIMEDIA Y UTILIDADES INTERNAS
  // ==========================================================

  private read<T>(url: string, options?: { params: HttpParams }): Observable<T> {
    return this.reachable ? this.http.get<T>(url, options) : NEVER;
  }

  private resolveImageUrl(url: string | null | undefined): string | null {
    if (!url) return null;
    if (
      url.startsWith('http://') ||
      url.startsWith('https://') ||
      url.startsWith('data:') ||
      url.startsWith('blob:') ||
      url.startsWith('/images/')
    ) {
      return url;
    }
    const base = this.mediaBaseUrl.replace(/\/+$/, '');
    const cleanUrl = url.startsWith('/') ? url : `/${url}`;
    return base ? `${base}${cleanUrl}` : cleanUrl;
  }

  private normalizeCategory(cat: CategoryDto): CategoryDto {
    return {
      ...cat,
      imageUrl: this.resolveImageUrl(cat.imageUrl),
    };
  }

  private normalizeProductListItem(item: ProductListItemDto): ProductListItemDto {
    return {
      ...item,
      primaryImageUrl: this.resolveImageUrl(item.primaryImageUrl),
    };
  }

  private normalizeProductDetail<T extends ProductDetailDto>(item: T): T {
    return {
      ...item,
      // La foto principal va primero: ficha, admin y vistas previas usan images[0]
      images: (item.images || [])
        .map((img) => this.normalizeProductImage(img))
        .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder),
    };
  }

  private normalizeProductImage(img: ProductImageDto): ProductImageDto {
    return {
      ...img,
      url: this.resolveImageUrl(img.url) || img.url,
    };
  }

  private toHttpParams(params?: object): HttpParams {
    let httpParams = new HttpParams();
    if (!params) return httpParams;

    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        httpParams = httpParams.set(key, String(value));
      }
    }
    return httpParams;
  }
}
