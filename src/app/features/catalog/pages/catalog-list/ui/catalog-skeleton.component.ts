import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Skeleton } from 'primeng/skeleton';

/** Hueco de una tarjeta mientras carga el catálogo. */
@Component({
  selector: 'app-catalog-skeleton',
  imports: [Skeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p-skeleton width="100%" height="320px" borderRadius="1rem" />
    <div class="body">
      <p-skeleton width="35%" height="0.875rem" />
      <p-skeleton width="85%" height="1.25rem" />
      <p-skeleton width="50%" height="1.5rem" />
      <p-skeleton width="100%" height="2.5rem" borderRadius="0.75rem" />
    </div>
  `,
  styles: `
    :host {
      display: block;
      padding: 0.75rem;
      border: 1px solid var(--hs-card-border);
      border-radius: 1.25rem;
      background: var(--hs-card-bg);
    }
    .body {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-top: 0.75rem;
    }
  `,
})
export class CatalogSkeletonComponent {}
