import { Component, ElementRef, computed, effect, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ResponseStatusService } from '../../../../core/platform';
import { SeoService } from '../../../../core/seo';
import { SettingsService } from '../../../../core/settings';
import { WhatsappService } from '../../../../core/whatsapp';
import {
  EmptyStateComponent,
  LoadErrorComponent,
  PriceComponent,
  ProductSectionComponent,
} from '../../../../shared/ui';
import { formatDay } from '../../../../shared/utils';
import { ProductDetailStore } from './data/product-detail.store';
import { fittingInquiry, restockInquiry } from './data/product-inquiries';
import { ProductDetailSkeletonComponent } from './ui/product-detail-skeleton.component';
import { ProductGalleryComponent } from './ui/product-gallery.component';
import { PurchaseActionsComponent } from './ui/purchase-actions.component';
import { PurchaseBarComponent } from './ui/purchase-bar.component';
import { SizePickerComponent } from './ui/size-picker.component';
import { StoreBenefitsComponent } from './ui/store-benefits.component';

/** Ficha de una prenda: conecta el store con las piezas visuales, el SEO y WhatsApp. */
@Component({
  selector: 'app-product-detail',
  imports: [
    EmptyStateComponent,
    LoadErrorComponent,
    PriceComponent,
    ProductDetailSkeletonComponent,
    ProductGalleryComponent,
    ProductSectionComponent,
    PurchaseActionsComponent,
    PurchaseBarComponent,
    RouterLink,
    SizePickerComponent,
    StoreBenefitsComponent,
  ],
  providers: [ProductDetailStore],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss',
})
export class ProductDetailComponent {
  protected readonly store = inject(ProductDetailStore);
  protected readonly settings = inject(SettingsService);
  private readonly whatsapp = inject(WhatsappService);
  private readonly seo = inject(SeoService);
  private readonly status = inject(ResponseStatusService);
  private readonly sizePicker = viewChild<SizePickerComponent, ElementRef<HTMLElement>>(
    SizePickerComponent,
    { read: ElementRef },
  );

  protected readonly offerDeadline = computed(() => {
    const endsOn = this.store.product()?.offerEndsOn;
    const day = endsOn ? formatDay(endsOn) : null;
    return day && `Oferta hasta el ${day}`;
  });
  protected readonly relatedHeading = computed(() => {
    if (!this.store.related().similar) return 'Disponible hoy en la tienda';
    return this.store.canOrder() ? 'También te puede gustar' : 'Parecidas que sí tenemos hoy';
  });

  constructor() {
    effect(() => this.updatePageInfo());
  }

  protected order(): void {
    const product = this.store.product();
    if (!product || !this.store.canOrder()) return;
    if (this.store.mustChooseSize()) {
      this.store.sizeMissing.set(true);
      // Desde la barra fija las tallas pueden estar fuera de la vista
      this.sizePicker()?.nativeElement.scrollIntoView({ block: 'center' });
      return;
    }

    this.whatsapp.openStockOrder({
      productName: product.name,
      productSlug: product.slug,
      price: product.price,
      selectedSize: this.store.selectedSize() ?? undefined,
    });
  }

  protected askFitting(): void {
    const product = this.store.product();
    if (!product) return;
    this.whatsapp.openGeneralInquiry(fittingInquiry(product, this.store.selectedSize()));
  }

  /** Sin tallas pregunta por la prenda entera */
  protected askRestock(sizes: readonly string[] = []): void {
    const product = this.store.product();
    if (product) this.whatsapp.openGeneralInquiry(restockInquiry(product, sizes));
  }

  private updatePageInfo(): void {
    const product = this.store.product();
    if (product) {
      this.seo.setProductSeo(product);
    } else if (this.store.notFound()) {
      this.status.set(404);
      this.seo.setPageSeo({ title: 'Prenda no encontrada | HillyStore', noIndex: true });
    } else {
      if (this.store.load.state().status === 'error') this.status.set(503);
      this.seo.setPageSeo({ title: 'Prenda en Stock | HillyStore' });
    }
  }
}
