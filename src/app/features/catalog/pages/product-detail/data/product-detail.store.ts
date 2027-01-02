import { Injectable, computed, inject, linkedSignal, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { ApiClient, isApiError } from '../../../../../core/api';
import { createLoadable } from '../../../../../shared/utils';

const MAX_RELATED = 4;

/** Estado de la ficha: la prenda de la URL, las relacionadas y la talla elegida. */
@Injectable()
export class ProductDetailStore {
  private readonly api = inject(ApiClient);

  readonly load = createLoadable(
    (slug) => this.api.getProductBySlug(slug),
    inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('slug') ?? '')),
  );
  readonly product = computed(() => {
    const state = this.load.state();
    return state.status === 'ready' ? state.data : null;
  });
  readonly notFound = computed(() => {
    const state = this.load.state();
    return state.status === 'error' && isApiError(state.error) && state.error.status === 404;
  });

  private readonly featured = createLoadable(() => this.api.getFeaturedProducts());
  readonly related = computed(() => {
    const state = this.featured.state();
    const slug = this.product()?.slug;
    return state.status === 'ready' && slug
      ? state.data.filter((p) => p.slug !== slug).slice(0, MAX_RELATED)
      : [];
  });

  readonly sizes = computed(() => {
    const product = this.product();
    return product?.usesSizes ? product.sizes : [];
  });
  /** Se reinicia sola al cambiar de prenda; con una única talla disponible ya viene elegida */
  readonly selectedSize = linkedSignal(() => {
    const inStock = this.sizes().filter((size) => size.inStock);
    return inStock.length === 1 ? inStock[0].label : null;
  });
  /** Intentó pedir sin elegir talla */
  readonly sizeMissing = signal(false);

  readonly canOrder = computed(() => {
    const sizes = this.sizes();
    return Boolean(
      this.product()?.isAvailable && (sizes.length === 0 || sizes.some((size) => size.inStock)),
    );
  });
  readonly mustChooseSize = computed(() => this.sizes().length > 0 && !this.selectedSize());

  selectSize(label: string): void {
    this.selectedSize.set(label);
    this.sizeMissing.set(false);
  }
}
