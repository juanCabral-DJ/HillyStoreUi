import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import { Skeleton } from 'primeng/skeleton';
import { Subject, debounceTime, map } from 'rxjs';
import { ApiClient } from '../../../../core/api';
import { ResponseStatusService } from '../../../../core/platform';
import { SeoService } from '../../../../core/seo';
import { SettingsService } from '../../../../core/settings';
import { Audience } from '../../../../shared/contracts';
import {
  EmptyStateComponent,
  LoadErrorComponent,
  ProductCardComponent,
} from '../../../../shared/ui';
import { STANDARD_SIZES, createLoadable } from '../../../../shared/utils';
import { parseFilters, toApiParams } from './catalog-filters';

const SEARCH_DEBOUNCE_MS = 400;
/** Fotos visibles al abrir la página: se cargan sin esperar al scroll */
const EAGER_CARDS = 4;

const AUDIENCES: readonly Audience[] = ['Mujeres', 'Hombres'];

interface FilterSelect {
  param: 'publico' | 'categoria' | 'talla';
  label: string;
  /** Opción que quita el filtro */
  all: string;
  value: string | null | undefined;
  /** Lo que se lee con el desplegable cerrado */
  text: string;
  options: Array<{ value: string; label: string }>;
}

const toOption = (value: string) => ({ value, label: value });

@Component({
  selector: 'app-catalog-list',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    Skeleton,
    ProductCardComponent,
    LoadErrorComponent,
    EmptyStateComponent,
  ],
  templateUrl: './catalog-list.component.html',
  styleUrl: './catalog-list.component.scss',
})
export class CatalogListComponent {
  private readonly api = inject(ApiClient);
  private readonly seo = inject(SeoService);
  private readonly status = inject(ResponseStatusService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly settingsService = inject(SettingsService);

  // La URL es la única fuente de verdad de los filtros
  private readonly filters$ = this.route.queryParamMap.pipe(map(parseFilters));
  protected readonly filters = toSignal(this.filters$, { requireSync: true });

  protected readonly results = createLoadable(
    (filters) => this.api.getProducts(toApiParams(filters)),
    this.filters$,
  );
  protected readonly page = computed(() => {
    const state = this.results.state();
    return state.status === 'ready' ? state.data : null;
  });
  protected readonly totalPages = computed(() => this.page()?.totalPages || 1);

  private readonly categoriesLoad = createLoadable(() => this.api.getCategories());
  protected readonly categories = computed(() => {
    const state = this.categoriesLoad.state();
    return state.status === 'ready' ? state.data.filter((c) => c.isActive) : [];
  });

  /** Los tres desplegables. La talla se oculta en categorías que no la usan (colonias...) */
  protected readonly selects = computed<FilterSelect[]>(() => {
    const { audience, category, size } = this.filters();
    const selected = this.categories().find((c) => c.slug === category);
    const selects: FilterSelect[] = [
      {
        param: 'publico',
        label: 'Público',
        all: 'Mujeres y hombres',
        value: audience,
        text: audience ?? 'Público',
        options: AUDIENCES.map(toOption),
      },
      {
        param: 'categoria',
        label: 'Categoría',
        all: 'Todas las categorías',
        value: category,
        text: selected?.name ?? 'Categoría',
        options: this.categories().map((c) => ({ value: c.slug, label: c.name })),
      },
    ];
    if (size || selected?.usesSizes !== false) {
      selects.push({
        param: 'talla',
        label: 'Talla',
        all: 'Todas las tallas',
        value: size,
        text: size ? `Talla ${size}` : 'Talla',
        options: STANDARD_SIZES.map(toOption),
      });
    }
    return selects;
  });
  protected readonly eagerCards = EAGER_CARDS;

  protected readonly hasFilters = computed(() => {
    const f = this.filters();
    return Boolean(f.audience || f.category || f.size || f.search);
  });

  protected readonly searchText = signal('');
  private readonly typing$ = new Subject<void>();

  constructor() {
    // Atrás/Adelante actualizan el buscador, sin borrar el espacio que se está escribiendo
    effect(() => {
      const search = this.filters().search;
      untracked(() => {
        if (this.searchText().trim() !== search) this.searchText.set(search);
      });
    });

    this.typing$
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), takeUntilDestroyed())
      .subscribe(() => this.applySearch());

    effect(() => this.updateSeo());
    effect(() => {
      if (this.results.state().status === 'error') this.status.set(503);
    });
  }

  protected onSearchInput(text: string): void {
    this.searchText.set(text);
    this.typing$.next();
  }

  protected applySearch(): void {
    const search = this.searchText().trim();
    if (search !== this.filters().search) {
      this.setFilter({ buscar: search || null });
    }
  }

  protected clearSearch(): void {
    this.searchText.set('');
    this.applySearch();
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

  protected selectFilter(param: FilterSelect['param'], value: string): void {
    this.setFilter({ [param]: value || null });
  }

  protected clearFilters(): void {
    this.searchText.set('');
    void this.router.navigate([], { relativeTo: this.route, queryParams: {}, scroll: 'manual' });
  }

  /** El router lleva arriba al cambiar de página */
  protected goToPage(page: number): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { pagina: page === 1 ? null : page },
      queryParamsHandling: 'merge',
    });
  }

  private updateSeo(): void {
    const { audience, category } = this.filters();
    const name = this.categories().find((c) => c.slug === category)?.name;

    const subject = [name ?? 'Ropa', audience && `para ${audience}`].filter(Boolean).join(' ');
    this.seo.setPageSeo({
      title:
        name || audience
          ? `${subject} en Stock en Baní | HillyStore`
          : 'Catálogo de Ropa en Stock en Baní · Mujeres y Hombres | HillyStore',
      description: name
        ? `Explora ${name.toLowerCase()} en stock disponibles hoy mismo en Baní, Peravia. Entrega inmediata y pedidos fáciles por WhatsApp con HillyStore.`
        : 'Explora las prendas en stock disponibles hoy en Baní: vestidos, camisas de lino, polos, jeans, accesorios y colonias. Pide fácil por WhatsApp.',
      canonicalPath: name ? `/catalogo?categoria=${encodeURIComponent(category!)}` : '/catalogo',
    });
  }
}
