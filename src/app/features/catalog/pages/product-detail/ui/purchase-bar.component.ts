import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Barra fija de compra en teléfono y tablet. */
@Component({
  selector: 'app-purchase-bar',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './purchase-bar.component.html',
  styleUrl: './purchase-bar.component.scss',
})
export class PurchaseBarComponent {
  readonly price = input.required<number>();
  readonly size = input<string | null>(null);
  readonly canOrder = input.required<boolean>();
  readonly mustChooseSize = input(false);
  readonly order = output<void>();
  readonly askRestock = output<void>();
}
