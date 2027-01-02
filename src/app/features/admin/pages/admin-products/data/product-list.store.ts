import { Injectable, computed, inject, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, finalize, map } from 'rxjs';
import { ApiClient } from '../../../../../core/api';
import { NotifyService } from '../../../../../core/notify';
import {
  AdminProductDto,
  Audience,
  PaginatedResponse,
  ProductFilterParams,
} from '../../../../../shared/contracts';
import { LoadState, createLoadable } from '../../../../../shared/utils';
import { DeleteRequest } from '../../../data/delete-request';

const PAGE_SIZE = 24;
const SEARCH_DEBOUNCE_MS = 300;

type AdminPage = PaginatedResponse<AdminProductDto>;
export type AudienceFilter = 'Todas' | Audience;
export type AvailabilityFilter = 'Todas' | 'Disponibles' | 'Agotadas';

/** Inventario del panel: filtros, página, disponibilidad y borrado. */
@Injectable()
export class ProductListStore {
  private readonly api = inject(ApiClient);
  private readonly notify = inject(NotifyService);

  // Filtros: los aplica el servidor para abarcar todo el inventario, no solo la página actual
  readonly searchText = signal('');
  readonly audience = signal<AudienceFilter>('Todas');
  readonly availability = signal<AvailabilityFilter>('Todas');
  private readonly search = toSignal(
    toObservable(this.searchText).pipe(
      debounceTime(SEARCH_DEBOUNCE_MS),
      map((text) => text.trim()),
      distinctUntilChanged(),
    ),
    { initialValue: '' },
  );
  /** Vuelve a 1 al cambiar cualquier filtro */
  readonly pageNumber = linkedSignal({
    source: () => [this.search(), this.audience(), this.availability()],
    computation: () => 1,
  });
  private readonly filters = computed<ProductFilterParams>(() => {
    const audience = this.audience();
    const availability = this.availability();
    return {
      page: this.pageNumber(),
      pageSize: PAGE_SIZE,
      search: this.search() || undefined,
      audience: audience === 'Todas' ? undefined : audience,
      isAvailable: availability === 'Todas' ? undefined : availability === 'Disponibles',
    };
  });

  readonly list = createLoadable(
    (filters) => this.api.getAdminProducts(filters),
    toObservable(this.filters),
  );
  /** Conserva la última página mientras llega la siguiente para que la tabla no parpadee */
  readonly page = linkedSignal<LoadState<AdminPage>, AdminPage | null>({
    source: this.list.state,
    computation: (state, previous) =>
      state.status === 'ready' ? state.data : (previous?.value ?? null),
  });

  /** Prenda cuya disponibilidad se está cambiando */
  readonly togglingId = signal<number | null>(null);
  readonly removal = new DeleteRequest<AdminProductDto>();

  toggleAvailability(product: AdminProductDto): void {
    if (this.togglingId() !== null) return;
    const isAvailable = !product.isAvailable;
    this.togglingId.set(product.id);
    this.api
      .setProductAvailability(product.id, isAvailable)
      .pipe(finalize(() => this.togglingId.set(null)))
      .subscribe({
        next: () => this.patchItem(product.id, { isAvailable }),
        error: (error: unknown) => this.notify.error(error, 'No se cambió la disponibilidad'),
      });
  }

  delete(): void {
    this.removal.confirm((product) => this.api.deleteProduct(product.id), {
      deleted: () => {
        this.notify.success('Prenda eliminada');
        const wasLastOnPage = this.page()?.items.length === 1;
        if (wasLastOnPage && this.pageNumber() > 1) {
          this.pageNumber.update((page) => page - 1);
        } else {
          this.list.reload();
        }
      },
      failed: (error) => this.notify.error(error, 'No se eliminó la prenda'),
    });
  }

  private patchItem(id: number, changes: Partial<AdminProductDto>): void {
    this.page.update(
      (page) =>
        page && {
          ...page,
          items: page.items.map((p) => (p.id === id ? { ...p, ...changes } : p)),
        },
    );
  }
}
