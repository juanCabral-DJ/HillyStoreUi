import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Botones de la ficha: pedir o probarse la prenda; si está agotada, preguntar o encargar. */
@Component({
  selector: 'app-purchase-actions',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './purchase-actions.component.html',
  styleUrl: './purchase-actions.component.scss',
})
export class PurchaseActionsComponent {
  readonly canOrder = input.required<boolean>();
  readonly hasSizes = input(false);
  readonly order = output<void>();
  readonly tryInStore = output<void>();
  readonly askRestock = output<void>();
}
