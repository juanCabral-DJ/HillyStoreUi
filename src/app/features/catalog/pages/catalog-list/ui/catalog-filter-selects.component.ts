import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FilterParam, FilterSelect } from '../data/filter-selects';

/** Desplegables de público, categoría y talla. */
@Component({
  selector: 'app-catalog-filter-selects',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalog-filter-selects.component.html',
  styleUrl: './catalog-filter-selects.component.scss',
})
export class CatalogFilterSelectsComponent {
  readonly selects = input.required<FilterSelect[]>();
  readonly changed = output<{ param: FilterParam; value: string }>();
}
