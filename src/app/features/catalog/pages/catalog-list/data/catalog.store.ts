import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { map } from 'rxjs';
import { ApiClient } from '../../../../../core/api';
import { createLoadable } from '../../../../../shared/utils';
import { parseFilters, toApiParams } from './catalog-filters';
import { FilterParam, buildFilterSelects } from './filter-selects';

/** Estado del catálogo. La URL es la única fuente de verdad de los filtros. */
@Injectable()
export class CatalogStore {
  private readonly api = inject(ApiClient);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly filters$ = this.route.queryParamMap.pipe(map(parseFilters));
  readonly filters = toSignal(this.filters$, { requireSync: true });
  readonly hasFilters = computed(() => {
    const f = this.filters();
    return Boolean(f.audience || f.category || f.size || f.search);
  });

  readonly results = createLoadable(
    (filters) => this.api.getProducts(toApiParams(filters)),
    this.filters$,
  );
  readonly page = computed(() => {
    const state = this.results.state();
    return state.status === 'ready' ? state.data : null;
  });

  private readonly categoriesLoad = createLoadable(() => this.api.getCategories());
  private readonly categories = computed(() => {
    const state = this.categoriesLoad.state();
    return state.status === 'ready' ? state.data.filter((c) => c.isActive) : [];
  });
  readonly categoryName = computed(
    () => this.categories().find((c) => c.slug === this.filters().category)?.name,
  );
  readonly selects = computed(() => buildFilterSelects(this.filters(), this.categories()));

  search(text: string): void {
    this.setFilter({ buscar: text || null });
  }

  selectFilter(param: FilterParam, value: string): void {
    this.setFilter({ [param]: value || null });
  }

  clearFilters(): void {
    void this.router.navigate([], { relativeTo: this.route, queryParams: {}, scroll: 'manual' });
  }

  /** El router lleva arriba al cambiar de página */
  goToPage(page: number): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { pagina: page === 1 ? null : page },
      queryParamsHandling: 'merge',
    });
  }

  /** Cambia filtros volviendo a la página 1 y sin mover el scroll */
  private setFilter(params: Params): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { ...params, pagina: null },
      queryParamsHandling: 'merge',
      scroll: 'manual',
    });
  }
}
