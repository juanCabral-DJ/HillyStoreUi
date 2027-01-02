import { Component, effect, inject } from '@angular/core';
import { ResponseStatusService } from '../../../../core/platform';
import { SeoService } from '../../../../core/seo';
import { SettingsService } from '../../../../core/settings';
import { WhatsappService } from '../../../../core/whatsapp';
import {
  EmptyStateComponent,
  LoadErrorComponent,
  ProductCardComponent,
} from '../../../../shared/ui';
import { catalogSeo } from './data/catalog-seo';
import { CatalogStore } from './data/catalog.store';
import { CatalogFilterSelectsComponent } from './ui/catalog-filter-selects.component';
import { CatalogPaginationComponent } from './ui/catalog-pagination.component';
import { CatalogSearchComponent } from './ui/catalog-search.component';
import { CatalogSkeletonComponent } from './ui/catalog-skeleton.component';
import { SheinNoticeComponent } from './ui/shein-notice.component';

/** Fotos visibles al abrir la página: se cargan sin esperar al scroll */
const EAGER_CARDS = 4;
const SKELETON_CARDS = 8;

/** Página del catálogo: conecta el store con las piezas visuales, el SEO y WhatsApp. */
@Component({
  selector: 'app-catalog-list',
  imports: [
    CatalogFilterSelectsComponent,
    CatalogPaginationComponent,
    CatalogSearchComponent,
    CatalogSkeletonComponent,
    EmptyStateComponent,
    LoadErrorComponent,
    ProductCardComponent,
    SheinNoticeComponent,
  ],
  providers: [CatalogStore],
  templateUrl: './catalog-list.component.html',
  styleUrl: './catalog-list.component.scss',
})
export class CatalogListComponent {
  protected readonly store = inject(CatalogStore);
  protected readonly settings = inject(SettingsService);
  protected readonly whatsapp = inject(WhatsappService);

  protected readonly eagerCards = EAGER_CARDS;
  protected readonly skeletons = Array.from({ length: SKELETON_CARDS }, (_, i) => i);

  constructor() {
    const seo = inject(SeoService);
    const status = inject(ResponseStatusService);
    effect(() => seo.setPageSeo(catalogSeo(this.store.filters(), this.store.categoryName())));
    effect(() => {
      if (this.store.results.state().status === 'error') status.set(503);
    });
  }
}
