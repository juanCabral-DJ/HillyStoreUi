import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import {
  Observable,
  concat,
  debounceTime,
  defaultIfEmpty,
  distinctUntilChanged,
  finalize,
  last,
  map,
  switchMap,
  tap,
} from 'rxjs';
import { ApiClient, getApiErrorMessage } from '../../../../core/api';
import { NotifyService } from '../../../../core/notify';
import { SeoService } from '../../../../core/seo';
import {
  AdminProductDto,
  Audience,
  CreateProductRequest,
  PaginatedResponse,
  ProductFilterParams,
  UpsertProductSizeInput,
} from '../../../../shared/contracts';
import {
  ConfirmDialogComponent,
  ImgFallbackDirective,
  LoadErrorComponent,
  PRODUCT_PLACEHOLDER,
} from '../../../../shared/ui';
import {
  LoadState,
  MAX_SIZE_LENGTH,
  STANDARD_SIZES,
  createLoadable,
  normalizeSize,
} from '../../../../shared/utils';
import { ImagePickerComponent } from '../../ui/image-picker.component';

const PAGE_SIZE = 24;
const SEARCH_DEBOUNCE_MS = 300;
// Límites del backend
const MAX_PRICE = 99_999_999.99;
const MAX_NAME = 180;
const DEFAULT_SIZES = ['S', 'M', 'L'];

type AdminPage = PaginatedResponse<AdminProductDto>;
type AvailabilityFilter = 'Todas' | 'Disponibles' | 'Agotadas';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [
    DecimalPipe,
    FormsModule,
    ButtonModule,
    DialogModule,
    ConfirmDialogComponent,
    ImagePickerComponent,
    ImgFallbackDirective,
    LoadErrorComponent,
  ],
  templateUrl: './admin-products.component.html',
  styleUrl: './admin-products.component.scss',
})
export class AdminProductsComponent {
  private readonly api = inject(ApiClient);
  private readonly notify = inject(NotifyService);

  // Filtros: los aplica el servidor para abarcar todo el inventario, no solo la página actual
  readonly searchFilter = signal('');
  readonly audienceFilter = signal<'Todas' | Audience>('Todas');
  readonly availabilityFilter = signal<AvailabilityFilter>('Todas');
  private readonly search = toSignal(
    toObservable(this.searchFilter).pipe(
      debounceTime(SEARCH_DEBOUNCE_MS),
      map((text) => text.trim()),
      distinctUntilChanged(),
    ),
    { initialValue: '' },
  );
  /** Vuelve a 1 al cambiar cualquier filtro */
  readonly pageNumber = linkedSignal({
    source: () => [this.search(), this.audienceFilter(), this.availabilityFilter()],
    computation: () => 1,
  });
  private readonly filters = computed<ProductFilterParams>(() => {
    const audience = this.audienceFilter();
    const availability = this.availabilityFilter();
    return {
      page: this.pageNumber(),
      pageSize: PAGE_SIZE,
      search: this.search() || undefined,
      audience: audience === 'Todas' ? undefined : audience,
      isAvailable: availability === 'Todas' ? undefined : availability === 'Disponibles',
    };
  });

  protected readonly list = createLoadable(
    (filters) => this.api.getAdminProducts(filters),
    toObservable(this.filters),
  );
  /** Conserva la última página mientras llega la siguiente para que la tabla no parpadee */
  readonly page = linkedSignal<LoadState<AdminPage>, AdminPage | null>({
    source: this.list.state,
    computation: (state, previous) =>
      state.status === 'ready' ? state.data : (previous?.value ?? null),
  });

  private readonly categoriesLoad = createLoadable(() => this.api.getAdminCategories());
  readonly categories = computed(() => {
    const state = this.categoriesLoad.state();
    return state.status === 'ready' ? state.data : [];
  });

  // Formulario Crear / Editar
  readonly isModalOpen = signal(false);
  readonly saving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly editing = signal<AdminProductDto | null>(null);
  readonly formName = signal('');
  readonly formDescription = signal('');
  readonly formPrice = signal<number | null>(null);
  readonly formAudience = signal<Audience>('Mujeres');
  readonly formCategoryId = signal<number | null>(null);
  readonly formIsAvailable = signal(true);
  readonly formIsFeatured = signal(false);
  readonly formSizes = signal<UpsertProductSizeInput[]>([]);
  readonly formFile = signal<File | null>(null);
  /** Fotos marcadas para borrar y foto elegida como principal; se aplican al guardar */
  readonly removedImageIds = signal<readonly number[]>([]);
  readonly primaryImageId = signal<number | null>(null);
  readonly customSize = signal('');

  protected readonly gallery = computed(() =>
    (this.editing()?.images ?? []).filter((img) => !this.removedImageIds().includes(img.id)),
  );
  /** Principal tras guardar: la elegida; si no, la foto nueva; si no, la primera que queda */
  protected readonly mainImageId = computed(
    () => this.primaryImageId() ?? (this.formFile() ? null : (this.gallery()[0]?.id ?? null)),
  );
  /** Las habituales más las que ya tenga la prenda, para poder quitarlas */
  protected readonly sizeOptions = computed(() => [
    ...new Set([...STANDARD_SIZES, ...this.formSizes().map((s) => s.label)]),
  ]);
  protected readonly maxSizeLength = MAX_SIZE_LENGTH;
  protected readonly maxName = MAX_NAME;
  protected readonly placeholder = PRODUCT_PLACEHOLDER;
  /** Categorías del público elegido; al editar se conserva la que la prenda ya tenía */
  readonly formCategories = computed(() => {
    const audience = this.formAudience();
    const editing = this.editing();
    const currentId = editing?.audience === audience ? editing.categoryId : null;
    return this.categories().filter(
      (c) => !c.audience || c.audience === audience || c.id === currentId,
    );
  });
  protected readonly categoryUsesSizes = computed(
    () => this.categories().find((c) => c.id === this.formCategoryId())?.usesSizes ?? true,
  );

  // Cambios en curso
  protected readonly togglingId = signal<number | null>(null);
  readonly toDelete = signal<AdminProductDto | null>(null);
  protected readonly deleting = signal(false);

  constructor() {
    inject(SeoService).setPageSeo({
      title: 'Gestión de Prendas · Panel Admin | HillyStore',
      noIndex: true,
    });
  }

  protected getSizeLabels(product: AdminProductDto): string {
    return product.sizes.map((s) => s.label).join(', ') || 'Talla única';
  }

  openCreateModal(): void {
    if (this.categories().length === 0) {
      this.categoriesLoad.reload();
      this.notify.warn(
        'Falta una categoría',
        'Crea una categoría antes de agregar prendas. Si ya tienes, espera un momento y vuelve a intentarlo.',
      );
      return;
    }
    this.editing.set(null);
    this.formName.set('');
    this.formDescription.set('');
    this.formPrice.set(null);
    this.formAudience.set('Mujeres');
    this.formIsAvailable.set(true);
    this.formIsFeatured.set(false);
    this.formSizes.set([]);
    this.onCategoryChange(this.formCategories()[0]?.id ?? null);
    this.openModal();
  }

  openEditModal(product: AdminProductDto): void {
    this.editing.set(product);
    this.formName.set(product.name);
    this.formDescription.set(product.description ?? '');
    this.formPrice.set(product.price);
    this.formAudience.set(product.audience);
    this.formCategoryId.set(product.categoryId);
    this.formIsAvailable.set(product.isAvailable);
    this.formIsFeatured.set(product.isFeatured);
    this.formSizes.set(product.sizes.map(({ label, inStock }) => ({ label, inStock })));
    this.openModal();
  }

  private openModal(): void {
    this.formFile.set(null);
    this.removedImageIds.set([]);
    this.primaryImageId.set(null);
    this.customSize.set('');
    this.formError.set(null);
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    if (!this.saving()) this.isModalOpen.set(false);
  }

  onAudienceChange(audience: Audience): void {
    this.formAudience.set(audience);
    // Sin elegir otra por su cuenta: la prenda acabaría en una categoría equivocada
    if (!this.formCategories().some((c) => c.id === this.formCategoryId())) {
      this.formCategoryId.set(null);
    }
  }

  onCategoryChange(id: number | null): void {
    this.formCategoryId.set(id);
    if (this.categoryUsesSizes() && this.formSizes().length === 0) {
      this.formSizes.set(DEFAULT_SIZES.map((label) => ({ label, inStock: true })));
    }
  }

  protected isSizeSelected(label: string): boolean {
    return this.formSizes().some((s) => s.label === label);
  }

  protected toggleSize(label: string): void {
    this.formSizes.update((sizes) =>
      sizes.some((s) => s.label === label)
        ? sizes.filter((s) => s.label !== label)
        : [...sizes, { label, inStock: true }],
    );
  }

  addCustomSize(): void {
    const label = normalizeSize(this.customSize());
    if (label && !this.isSizeSelected(label)) this.toggleSize(label);
    this.customSize.set('');
  }

  removeImage(id: number): void {
    this.removedImageIds.update((ids) => [...ids, id]);
    if (this.primaryImageId() === id) this.primaryImageId.set(null);
  }

  protected toggleSizeStock(label: string): void {
    this.formSizes.update((sizes) =>
      sizes.map((s) => (s.label === label ? { ...s, inStock: !s.inStock } : s)),
    );
  }

  saveProduct(): void {
    if (this.saving()) return; // doble clic
    const payload = this.buildPayload();
    if (!payload) return;

    const editing = this.editing();
    this.formError.set(null);
    this.saving.set(true);

    const save$ = editing
      ? this.api.updateProduct(editing.id, payload)
      : this.api.createProduct(payload);

    let saved: AdminProductDto | null = null;
    const pendingIds = this.removedImageIds();
    save$
      .pipe(
        switchMap((product) => {
          saved = product;
          return this.syncImages(product);
        }),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: () => {
          this.isModalOpen.set(false);
          this.notify.success(editing ? 'Prenda actualizada' : 'Prenda creada');
          this.list.reload();
        },
        error: (error: unknown) => {
          const reason = getApiErrorMessage(error, 'Revisa tu conexión e inténtalo de nuevo.');
          if (saved) {
            const deletedIds = pendingIds.filter((id) => !this.removedImageIds().includes(id));
            // Los datos ya se guardaron: el siguiente intento edita, no crea otra prenda
            this.editing.set(this.withoutDeleted(saved, deletedIds));
            this.formError.set(`La prenda se guardó, pero fallaron las fotos. ${reason}`);
            this.list.reload();
          } else {
            this.formError.set(`No se guardó la prenda. ${reason}`);
          }
        },
      });
  }

  /** Valida el formulario; si algo falta deja el motivo en `formError` y devuelve null */
  private buildPayload(): CreateProductRequest | null {
    const name = this.formName().trim();
    const price = this.formPrice();
    const categoryId = this.formCategoryId();

    if (!name || name.length > MAX_NAME) {
      this.formError.set(`Escribe el nombre de la prenda (máximo ${MAX_NAME} caracteres).`);
      return null;
    }
    if (price === null || !(price > 0) || price > MAX_PRICE) {
      this.formError.set('Escribe un precio mayor que cero.');
      return null;
    }
    if (categoryId === null) {
      this.formError.set('Elige una categoría.');
      return null;
    }
    return {
      name,
      description: this.formDescription().trim() || null,
      price,
      audience: this.formAudience(),
      categoryId,
      isAvailable: this.formIsAvailable(),
      isFeatured: this.formIsFeatured(),
      sizes: this.categoryUsesSizes() ? this.formSizes() : [],
    };
  }

  /** Aplica en orden los cambios de fotos. La subida va al final: reintentar no la duplica. */
  private syncImages(product: AdminProductDto): Observable<unknown> {
    const file = this.formFile();
    const primaryId = this.primaryImageId();
    const steps: Observable<unknown>[] = this.removedImageIds().map((id) =>
      this.api
        .deleteProductImage(product.id, id)
        .pipe(tap(() => this.removedImageIds.update((ids) => ids.filter((i) => i !== id)))),
    );
    if (primaryId !== null) steps.push(this.api.setPrimaryProductImage(product.id, primaryId));
    if (file) {
      steps.push(this.api.uploadProductImage(product.id, file, { isPrimary: primaryId === null }));
    }
    return concat(...steps).pipe(defaultIfEmpty(null), last());
  }

  private withoutDeleted(product: AdminProductDto, ids: readonly number[]): AdminProductDto {
    return { ...product, images: product.images.filter((img) => !ids.includes(img.id)) };
  }

  toggleAvailability(product: AdminProductDto): void {
    if (this.togglingId() !== null) return;
    const isAvailable = !product.isAvailable;
    this.togglingId.set(product.id);
    this.api
      .setProductAvailability(product.id, isAvailable)
      .pipe(finalize(() => this.togglingId.set(null)))
      .subscribe({
        next: () =>
          this.page.update(
            (page) =>
              page && {
                ...page,
                items: page.items.map((p) => (p.id === product.id ? { ...p, isAvailable } : p)),
              },
          ),
        error: (error: unknown) => this.notify.error(error, 'No se cambió la disponibilidad'),
      });
  }

  deleteProduct(): void {
    const target = this.toDelete();
    if (!target || this.deleting()) return;
    this.deleting.set(true);
    this.api
      .deleteProduct(target.id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.toDelete.set(null);
          this.notify.success('Prenda eliminada');
          const wasLastOnPage = this.page()?.items.length === 1;
          if (wasLastOnPage && this.pageNumber() > 1) {
            this.pageNumber.update((page) => page - 1);
          } else {
            this.list.reload();
          }
        },
        error: (error: unknown) => this.notify.error(error, 'No se eliminó la prenda'),
      });
  }
}
