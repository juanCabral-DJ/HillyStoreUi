import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductListItemDto } from '../../contracts';
import { ImgFallbackDirective, PRODUCT_PLACEHOLDER } from '../img-fallback.directive';
import { PriceComponent } from '../price.component';

/** Tarjeta de prenda. Toda ella lleva a la ficha, donde se elige la talla y se pide. */
@Component({
  selector: 'hs-product-card',
  imports: [RouterLink, ImgFallbackDirective, PriceComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.scss',
})
export class ProductCardComponent {
  readonly product = input.required<ProductListItemDto>();
  /** Para las fotos visibles al abrir la página */
  readonly eager = input(false);

  protected readonly imageUrl = computed(
    () => this.product().primaryImageUrl || PRODUCT_PLACEHOLDER,
  );
  protected readonly tag = computed(() => {
    const { isAvailable, originalPrice } = this.product();
    if (!isAvailable) return 'Agotada';
    return originalPrice ? 'Oferta' : null;
  });
  protected readonly sizes = computed(() => {
    const sizes = this.product().availableSizes;
    if (sizes.length === 0) return null;
    return `${sizes.length === 1 ? 'Talla' : 'Tallas'} ${sizes.join(', ')}`;
  });
}
