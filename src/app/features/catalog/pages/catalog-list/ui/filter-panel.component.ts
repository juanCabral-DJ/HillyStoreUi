import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FilterGroup, FilterParam } from '../data/filter-groups';

/** Filtros del catálogo: público, tipo de ropa, talla y ofertas. */
@Component({
  selector: 'app-filter-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './filter-panel.component.html',
  styleUrl: './filter-panel.component.scss',
})
export class FilterPanelComponent {
  /** El panel está dos veces en la página (al lado y en el teléfono): separa sus opciones */
  readonly name = input.required<string>();
  readonly groups = input.required<FilterGroup[]>();
  readonly onOffer = input(false);
  /** `null` quita el filtro */
  readonly changed = output<{ param: FilterParam; value: string | null }>();
}
