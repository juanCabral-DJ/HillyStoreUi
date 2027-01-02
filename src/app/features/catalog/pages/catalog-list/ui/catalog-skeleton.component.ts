import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Skeleton } from 'primeng/skeleton';

/** Hueco de una tarjeta mientras carga el catálogo. */
@Component({
  selector: 'app-catalog-skeleton',
  imports: [Skeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p-skeleton width="100%" height="auto" borderRadius="0.875rem" styleClass="photo" />
    <div class="body">
      <p-skeleton width="85%" height="1.25rem" />
      <p-skeleton width="50%" height="1.25rem" />
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    :host ::ng-deep .photo {
      aspect-ratio: 3 / 4;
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
