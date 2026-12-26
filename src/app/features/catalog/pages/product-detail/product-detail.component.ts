import { DecimalPipe } from '@angular/common';
import {
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Skeleton } from 'primeng/skeleton';
import { map } from 'rxjs';
import { ApiClient, isApiError } from '../../../../core/api';
import { ResponseStatusService } from '../../../../core/platform';
import { SeoService } from '../../../../core/seo';
import { SettingsService } from '../../../../core/settings';
import { WhatsappService } from '../../../../core/whatsapp';
import {
  EmptyStateComponent,
  ImgFallbackDirective,
  LoadErrorComponent,
  PRODUCT_PLACEHOLDER,
  ProductCardComponent,
} from '../../../../shared/ui';
import { createLoadable, formatPrice } from '../../../../shared/utils';

const MAX_RELATED = 4;

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    DecimalPipe,
    RouterLink,
    Skeleton,
    ProductCardComponent,
    ImgFallbackDirective,
    LoadErrorComponent,
    EmptyStateComponent,
  ],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss',
})
export class ProductDetailComponent {
  private readonly api = inject(ApiClient);
  private readonly whatsapp = inject(WhatsappService);
  private readonly seo = inject(SeoService);
  private readonly status = inject(ResponseStatusService);
  protected readonly settingsService = inject(SettingsService);

  protected readonly load = createLoadable(
    (slug) => this.api.getProductBySlug(slug),
    inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('slug') ?? '')),
  );
  readonly product = computed(() => {
    const state = this.load.state();
    return state.status === 'ready' ? state.data : null;
  });
  protected readonly notFound = computed(() => {
    const state = this.load.state();
    return state.status === 'error' && isApiError(state.error) && state.error.status === 404;
  });

  private readonly featured = createLoadable(() => this.api.getFeaturedProducts());
  protected readonly related = computed(() => {
    const state = this.featured.state();
    const slug = this.product()?.slug;
    return state.status === 'ready' && slug
      ? state.data.filter((p) => p.slug !== slug).slice(0, MAX_RELATED)
      : [];
  });

  // Se reinician solos al cambiar de prenda
  protected readonly imageIndex = linkedSignal({ source: this.product, computation: () => 0 });
  readonly selectedSize = linkedSignal(() => {
    const inStock = this.sizes().filter((size) => size.inStock);
    return inStock.length === 1 ? inStock[0].label : null;
  });
  readonly sizeError = signal(false);

  protected readonly sizes = computed(() => {
    const product = this.product();
    return product?.usesSizes ? product.sizes : [];
  });
  readonly canOrder = computed(() => {
    const sizes = this.sizes();
    return Boolean(
      this.product()?.isAvailable && (sizes.length === 0 || sizes.some((size) => size.inStock)),
    );
  });
  protected readonly mustChooseSize = computed(
    () => this.sizes().length > 0 && !this.selectedSize(),
  );
  private readonly sizesBox = viewChild<ElementRef<HTMLElement>>('sizesBox');
  protected readonly currentImage = computed(
    () => this.product()?.images[this.imageIndex()]?.url || PRODUCT_PLACEHOLDER,
  );

  constructor() {
    effect(() => {
      const product = this.product();
      if (product) {
        this.seo.setProductSeo(product);
      } else if (this.notFound()) {
        this.status.set(404);
        this.seo.setPageSeo({ title: 'Prenda no encontrada | HillyStore', noIndex: true });
      } else {
        if (this.load.state().status === 'error') this.status.set(503);
        this.seo.setPageSeo({ title: 'Prenda en Stock | HillyStore' });
      }
    });
  }

  selectSize(label: string): void {
    this.selectedSize.set(label);
    this.sizeError.set(false);
  }

  onOrderWhatsApp(): void {
    const product = this.product();
    if (!product || !this.canOrder()) return;
    if (this.mustChooseSize()) {
      this.sizeError.set(true);
      // Desde la barra fija las tallas pueden estar fuera de la vista
      this.sizesBox()?.nativeElement.scrollIntoView({ block: 'center' });
      return;
    }

    this.whatsapp.openStockOrder({
      productName: product.name,
      productSlug: product.slug,
      price: product.price,
      selectedSize: this.selectedSize() ?? undefined,
    });
  }

  onAskFittingInStore(): void {
    const product = this.product();
    if (!product) return;
    const size = this.selectedSize() ? ` en talla ${this.selectedSize()}` : '';
    this.whatsapp.openGeneralInquiry(
      `¡Hola HillyStore! Me interesa pasar por la tienda en Baní para probarme esta prenda${size}:\n• *${product.name}* (${formatPrice(product.price)})\n¿La tienen disponible hoy?`,
    );
  }

  onAskRestock(): void {
    const product = this.product();
    if (!product) return;
    this.whatsapp.openGeneralInquiry(
      `¡Hola HillyStore! Vi que *${product.name}* está agotada. ¿Saben si volverá a estar disponible?`,
    );
  }
}
