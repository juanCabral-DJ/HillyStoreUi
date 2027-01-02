import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CategoryDto } from '../../../../../shared/contracts';
import { ImgFallbackDirective } from '../../../../../shared/ui';
import { RowActionsComponent, StatusPillComponent } from '../../../ui';

/** Lista de categorías del panel. */
@Component({
  selector: 'app-category-table',
  imports: [ImgFallbackDirective, RowActionsComponent, StatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './category-table.component.html',
  styleUrl: './category-table.component.scss',
})
export class CategoryTableComponent {
  readonly categories = input.required<CategoryDto[]>();
  readonly edit = output<CategoryDto>();
  readonly remove = output<CategoryDto>();
}
