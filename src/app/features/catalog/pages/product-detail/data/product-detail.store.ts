import { Injectable, computed, inject, linkedSignal, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { Observable, filter, map, of, switchMap } from 'rxjs';
import { ApiClient, isApiError } from '../../../../../core/api';
import { ProductDetailDto, ProductListItemDto } from '../../../../../shared/contracts';
import { createLoadable } from '../../../../../shared/utils';

const MAX_RELATED = 4;

interface Related {
  /** Del mismo tipo y público; si no, son las destacadas de la tienda */
  similar: boolean;
  products: ProductListItemDto[];
}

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

  private readonly relatedLoad = createLoadable(
    (product) => this.findRelated(product),
    toObservable(this.product).pipe(filter((product) => product !== null)),
  );
  readonly related = computed<Related>(() => {
    const state = this.relatedLoad.state();
    return state.status === 'ready' ? state.data : { similar: false, products: [] };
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

  readonly soldOutSizes = computed(() =>
    this.sizes()
      .filter((size) => !size.inStock)
      .map((size) => size.label),
  );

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

  private findRelated({ slug, categorySlug, audience }: ProductDetailDto): Observable<Related> {
    const others = (items: ProductListItemDto[]) =>
      items.filter((item) => item.slug !== slug).slice(0, MAX_RELATED);
    // Una de más: la propia prenda puede venir en la lista
    const params = { category: categorySlug, audience, isAvailable: true };
    return this.api.getProducts({ ...params, pageSize: MAX_RELATED + 1 }).pipe(
      map((page) => others(page.items)),
      switchMap((similar) =>
        similar.length > 0
          ? of({ similar: true, products: similar })
          : this.api
              .getFeaturedProducts()
              .pipe(map((items) => ({ similar: false, products: others(items) }))),
      ),
    );
  }
}
