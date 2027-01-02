import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AdminProductDto } from '../../../../../shared/contracts';
import { ImgFallbackDirective, PRODUCT_PLACEHOLDER } from '../../../../../shared/ui';
import { RowActionsComponent } from '../../../ui';

/** Prendas de una página del inventario. */
@Component({
  selector: 'app-product-table',
  imports: [DecimalPipe, ImgFallbackDirective, RowActionsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-table.component.html',
  styleUrl: './product-table.component.scss',
})
export class ProductTableComponent {
  readonly products = input.required<AdminProductDto[]>();
  /** Prenda cuya disponibilidad se está guardando */
  readonly togglingId = input<number | null>(null);
  readonly availabilityToggled = output<AdminProductDto>();
  readonly edit = output<AdminProductDto>();
  readonly remove = output<AdminProductDto>();

  protected readonly placeholder = PRODUCT_PLACEHOLDER;

  protected sizeLabels(product: AdminProductDto): string {
    return product.sizes.map((s) => s.label).join(', ') || 'Talla única';
  }
}
