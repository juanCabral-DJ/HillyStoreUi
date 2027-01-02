import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Skeleton } from 'primeng/skeleton';

/** Hueco de la ficha mientras carga. */
@Component({
  selector: 'app-product-detail-skeleton',
  imports: [Skeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <p-skeleton width="100%" height="520px" borderRadius="1.5rem" />
    <div class="info">
      <p-skeleton width="30%" height="1.25rem" />
      <p-skeleton width="90%" height="2.5rem" />
      <p-skeleton width="40%" height="2rem" />
      <p-skeleton width="100%" height="6rem" borderRadius="1rem" />
      <p-skeleton width="100%" height="3.5rem" borderRadius="9999px" />
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 1fr;
      gap: 2rem;
    }
    @media (min-width: 1024px) {
      :host {
        grid-template-columns: 1fr 1fr;
        gap: 3.5rem;
      }
    }
    .info {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
  `,
})
export class ProductDetailSkeletonComponent {}
