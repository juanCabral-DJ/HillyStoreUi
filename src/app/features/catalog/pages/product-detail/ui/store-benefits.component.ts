import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Retiro, envío y pagos en la tienda de Baní. */
@Component({
  selector: 'app-store-benefits',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './store-benefits.component.html',
  styleUrl: './store-benefits.component.scss',
})
export class StoreBenefitsComponent {
  readonly address = input.required<string>();
  readonly hours = input.required<string>();
}
