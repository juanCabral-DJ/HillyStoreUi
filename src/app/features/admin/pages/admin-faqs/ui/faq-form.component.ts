import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FaqDraft } from '../data/faq-draft';

/** Campos de una pregunta frecuente. */
@Component({
  selector: 'app-faq-form',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './faq-form.component.html',
  styleUrl: './faq-form.component.scss',
})
export class FaqFormComponent {
  readonly draft = model.required<FaqDraft>();

  protected patch(changes: Partial<FaqDraft>): void {
    this.draft.update((draft) => ({ ...draft, ...changes }));
  }
}
