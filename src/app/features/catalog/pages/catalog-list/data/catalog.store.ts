import { Injectable, computed, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { ApiClient } from '../../../../../core/api';
import { createLoadable, fitsAudience } from '../../../../../shared/utils';
import { parseFilters, toApiParams } from './catalog-filters';
import { FilterParam, activeFilters, buildFilterGroups } from './filter-groups';

const MAX_SUGGESTIONS = 4;

/** Estado del catálogo. La URL es la única fuente de verdad de los filtros. */
@Injectable()
export class CatalogStore {
  private readonly api = inject(ApiClient);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly filters$ = this.route.queryParamMap.pipe(map(parseFilters));
  readonly filters = toSignal(this.filters$, { requireSync: true });

  readonly results = createLoadable(
    (filters) => this.api.getProducts(toApiParams(filters)),
    this.filters$,
  );
  readonly page = computed(() => {
    const state = this.results.state();
    return state.status === 'ready' ? state.data : null;
  });

  readonly isEmpty = computed(() => this.page()?.items.length === 0);

  /** Solo se piden si no hay resultados */
  private readonly featured = createLoadable(
    () => this.api.getFeaturedProducts(),
    toObservable(this.isEmpty).pipe(filter(Boolean)),
  );
  readonly suggestions = computed(() => {
    const state = this.featured.state();
    return state.status === 'ready' ? state.data.slice(0, MAX_SUGGESTIONS) : [];
  });

  private readonly categoriesLoad = createLoadable(() => this.api.getCategories());
  private readonly categories = computed(() => {
    const state = this.categoriesLoad.state();
    return state.status === 'ready' ? state.data.filter((c) => c.isActive) : [];
  });
  readonly categoryName = computed(
    () => this.categories().find((c) => c.slug === this.filters().category)?.name,
  );
  readonly groups = computed(() => buildFilterGroups(this.filters(), this.categories()));
  readonly active = computed(() => activeFilters(this.filters(), this.categoryName()));

  /** `null` quita el filtro */
  setFilter(param: FilterParam, value: string | null): void {
    const params: Params = { [param]: value };
    if (param === 'publico' && !this.categoryFits(value)) params['categoria'] = null;
    this.applyParams(params);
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

  /** Vestidos, por ejemplo, no existe en Hombres: dejarla puesta daría una lista vacía */
  private categoryFits(audience: string | null): boolean {
    const category = this.categories().find((c) => c.slug === this.filters().category);
    return !category || (audience !== 'Mujeres' && audience !== 'Hombres')
      ? true
      : fitsAudience(category, audience);
  }

  /** Cambia filtros volviendo a la página 1 y sin mover el scroll */
  private applyParams(params: Params): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { ...params, pagina: null },
      queryParamsHandling: 'merge',
      scroll: 'manual',
    });
  }
}
