import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FaqDto } from '../../../../../shared/contracts';
import { RowActionsComponent, StatusPillComponent } from '../../../ui';

/** Lista de preguntas frecuentes del panel. */
@Component({
  selector: 'app-faq-list',
  imports: [RowActionsComponent, StatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './faq-list.component.html',
  styleUrl: './faq-list.component.scss',
})
export class FaqListComponent {
  readonly faqs = input.required<FaqDto[]>();
  readonly edit = output<FaqDto>();
  readonly remove = output<FaqDto>();
}
