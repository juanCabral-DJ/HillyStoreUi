import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';
import { Audience, ProductImageDto } from '../../../../../shared/contracts';
import { ImgFallbackDirective, PRODUCT_PLACEHOLDER } from '../../../../../shared/ui';

/** Fotos de la prenda con miniaturas. */
@Component({
  selector: 'app-product-gallery',
  imports: [ImgFallbackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-gallery.component.html',
  styleUrl: './product-gallery.component.scss',
})
export class ProductGalleryComponent {
  readonly images = input.required<ProductImageDto[]>();
  readonly name = input.required<string>();
  readonly audience = input.required<Audience>();
  readonly inStock = input.required<boolean>();

  /** Vuelve a la primera foto al cambiar de prenda */
  protected readonly index = linkedSignal({ source: this.images, computation: () => 0 });
  protected readonly current = computed(
    () => this.images()[this.index()]?.url || PRODUCT_PLACEHOLDER,
  );
}
