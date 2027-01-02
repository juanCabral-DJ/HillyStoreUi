import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ProductListItemDto } from '../../../../../shared/contracts';
import { ProductCardComponent } from '../../../../../shared/ui';

/** Otras prendas en stock al final de la ficha. */
@Component({
  selector: 'app-related-products',
  imports: [ProductCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './related-products.component.html',
  styleUrl: './related-products.component.scss',
})
export class RelatedProductsComponent {
  readonly products = input.required<ProductListItemDto[]>();
}
