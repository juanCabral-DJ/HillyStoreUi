import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { formatPrice } from '../utils/price';

/** Precio que se cobra hoy y, si hay oferta, el normal tachado. El tamaño lo da quien lo usa. */
@Component({
  selector: 'hs-price',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <strong>{{ current() }}</strong>
    @if (previous(); as previous) {
      <s><span class="sr-only">Antes </span>{{ previous }}</s>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 0.1rem 0.5em;
      color: var(--hs-text);
    }
    strong {
      font-weight: 700;
      white-space: nowrap;
    }
    s {
      font-size: 0.82em;
      white-space: nowrap;
      color: var(--hs-text-muted);
    }
  `,
})
export class PriceComponent {
  readonly price = input.required<number>();
  readonly originalPrice = input<number | null>();

  protected readonly current = computed(() => formatPrice(this.price()));
  protected readonly previous = computed(() => {
    const original = this.originalPrice();
    return original && original > this.price() ? formatPrice(original) : null;
  });
}
