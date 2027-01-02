import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Skeleton } from 'primeng/skeleton';
import { ProductListItemDto } from '../../../../shared/contracts';
import { LoadErrorComponent, ProductSectionComponent } from '../../../../shared/ui';
import { LoadState } from '../../../../shared/utils';

/** Prendas destacadas del inicio. */
@Component({
  selector: 'app-featured-products',
  imports: [Skeleton, ProductSectionComponent, LoadErrorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hs-product-section
      class="hs-container hs-section"
      heading="Disponible hoy en la tienda"
      [products]="products()"
    >
      @if (state().status === 'loading') {
        <div class="hs-product-grid" aria-hidden="true">
          @for (item of [1, 2, 3, 4]; track item) {
            <p-skeleton width="100%" height="20rem" borderRadius="0.875rem" />
          }
        </div>
      } @else if (state().status === 'error') {
        <hs-load-error message="No pudimos cargar las prendas." (retry)="retry.emit()" />
      } @else if (products().length === 0) {
        <p>Estamos renovando las prendas destacadas. Toca "Ver todo" para ver lo disponible.</p>
      }
    </hs-product-section>
  `,
  styles: `
    p {
      margin: 0;
      color: var(--hs-text-muted);
    }
  `,
})
export class FeaturedProductsComponent {
  readonly state = input.required<LoadState<ProductListItemDto[]>>();
  readonly retry = output<void>();

  protected readonly products = computed(() => {
    const state = this.state();
    return state.status === 'ready' ? state.data : [];
  });
}
