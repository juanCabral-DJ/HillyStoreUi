import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AudienceFilter, AvailabilityFilter } from '../data/product-list.store';

/** Buscador y filtros del inventario. */
@Component({
  selector: 'app-product-filters',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-filters.component.html',
  styleUrl: './product-filters.component.scss',
})
export class ProductFiltersComponent {
  readonly search = model.required<string>();
  readonly audience = model.required<AudienceFilter>();
  readonly availability = model.required<AvailabilityFilter>();
}
