import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WhatsappService } from '../../../core/whatsapp/whatsapp.service';
import { ProductListItemDto } from '../../contracts';
import { ImgFallbackDirective, PRODUCT_PLACEHOLDER } from '../img-fallback.directive';

/** Tarjeta de prenda usada en el catálogo, el carrusel del inicio y los relacionados. */
@Component({
  selector: 'hs-product-card',
  imports: [DecimalPipe, RouterLink, ImgFallbackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.scss',
})
export class ProductCardComponent {
  private readonly whatsapp = inject(WhatsappService);

  readonly product = input.required<ProductListItemDto>();
  /** Versión reducida sin tallas ni botón de pedido */
  readonly compact = input(false);
  /** Para las fotos visibles al abrir la página */
  readonly eager = input(false);

  protected readonly imageUrl = computed(
    () => this.product().primaryImageUrl || PRODUCT_PLACEHOLDER,
  );
  protected readonly link = computed(() => ['/catalogo', this.product().slug]);
  /** Con varias tallas el cliente debe elegir en la ficha; nunca se elige por él. */
  protected readonly mustChooseSize = computed(() => this.product().availableSizes.length > 1);

  protected order(): void {
    const { name, slug, price, availableSizes } = this.product();
    this.whatsapp.openStockOrder({
      productName: name,
      productSlug: slug,
      price,
      selectedSize: availableSizes[0],
    });
  }
}
