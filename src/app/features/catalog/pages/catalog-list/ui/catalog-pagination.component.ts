import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Anterior / Siguiente del catálogo. */
@Component({
  selector: 'app-catalog-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'navigation', 'aria-label': 'Páginas del catálogo' },
  templateUrl: './catalog-pagination.component.html',
  styleUrl: './catalog-pagination.component.scss',
})
export class CatalogPaginationComponent {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly pageChange = output<number>();
}
