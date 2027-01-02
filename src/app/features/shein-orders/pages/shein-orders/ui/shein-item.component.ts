import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { SheinFormItem } from '../../../../../shared/contracts';
import { STANDARD_SIZES } from '../../../../../shared/utils';
import { MAX_QUANTITY, shortLink, toHttpUrl } from '../data/shein-draft';
import { SheinItemChanges } from '../data/shein-order.store';

/** Una prenda del pedido: link, talla, cantidad y detalle. */
@Component({
  selector: 'app-shein-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shein-item.component.html',
  styleUrl: './shein-item.component.scss',
})
export class SheinItemComponent {
  readonly item = input.required<SheinFormItem>();
  /** Posición en la lista, desde 1 */
  readonly number = input.required<number>();
  /** Falta elegir la talla */
  readonly missing = input(false);
  readonly changed = output<SheinItemChanges>();
  readonly removed = output<void>();

  /** null si es un código y no un link */
  protected readonly url = computed(() => toHttpUrl(this.item().link));
  protected readonly label = computed(() => shortLink(this.item().link));
  protected readonly sizes = [...STANDARD_SIZES, 'Única / Otra'];
  protected readonly maxQuantity = MAX_QUANTITY;
}
