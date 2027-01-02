import { Component, computed, effect, inject, signal } from '@angular/core';
import { DrawerModule } from 'primeng/drawer';
import { ResponseStatusService } from '../../../../core/platform';
import { SeoService } from '../../../../core/seo';
import { SettingsService } from '../../../../core/settings';
import { SheinEntryService } from '../../../../core/shein';
import {
  LoadErrorComponent,
  ProductCardComponent,
  ProductSectionComponent,
  SheinLinkBoxComponent,
} from '../../../../shared/ui';
import { catalogCount, catalogHeading, emptyMessage } from './data/catalog-heading';
import { catalogSeo } from './data/catalog-seo';
import { CatalogStore } from './data/catalog.store';
import { ActiveFiltersComponent } from './ui/active-filters.component';
import { CatalogPaginationComponent } from './ui/catalog-pagination.component';
import { CatalogSkeletonComponent } from './ui/catalog-skeleton.component';
import { FilterPanelComponent } from './ui/filter-panel.component';
import { SheinNoticeComponent } from './ui/shein-notice.component';

/** Fotos visibles al abrir la página: se cargan sin esperar al scroll */
const EAGER_CARDS = 4;
const SKELETON_CARDS = 8;

/** Página del catálogo: conecta el store con las piezas visuales y el SEO. */
@Component({
  selector: 'app-catalog-list',
  imports: [
    ActiveFiltersComponent,
    CatalogPaginationComponent,
    CatalogSkeletonComponent,
    DrawerModule,
    FilterPanelComponent,
    LoadErrorComponent,
    ProductCardComponent,
    ProductSectionComponent,
    SheinLinkBoxComponent,
    SheinNoticeComponent,
  ],
  providers: [CatalogStore],
  templateUrl: './catalog-list.component.html',
  styleUrl: './catalog-list.component.scss',
})
export class CatalogListComponent {
  protected readonly store = inject(CatalogStore);
  protected readonly settings = inject(SettingsService);
  protected readonly sheinEntry = inject(SheinEntryService);

  protected readonly eagerCards = EAGER_CARDS;
  protected readonly skeletons = Array.from({ length: SKELETON_CARDS }, (_, i) => i);
  /** Filtros del teléfono */
  protected readonly filtersOpen = signal(false);

  protected readonly empty = computed(() => emptyMessage(this.store.filters()));
  protected readonly heading = computed(() =>
    this.store.isEmpty()
      ? this.empty().title
      : catalogHeading(this.store.filters(), this.store.categoryName()),
  );
  protected readonly count = computed(() => {
    const page = this.store.page();
    return page ? catalogCount(page.totalCount, this.store.filters()) : '';
  });

  constructor() {
    const seo = inject(SeoService);
    const status = inject(ResponseStatusService);
    effect(() => seo.setPageSeo(catalogSeo(this.store.filters(), this.store.categoryName())));
    effect(() => {
      if (this.store.results.state().status === 'error') status.set(503);
    });
  }
}
