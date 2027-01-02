import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ImagePickerComponent } from '../../../ui';
import { CategoryDraft } from '../data/category-draft';

/** Campos de una categoría. */
@Component({
  selector: 'app-category-form',
  imports: [FormsModule, ImagePickerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './category-form.component.html',
  styleUrl: './category-form.component.scss',
})
export class CategoryFormComponent {
  readonly draft = model.required<CategoryDraft>();
  /** Foto que ya está en el servidor */
  readonly currentImageUrl = input<string | null>(null);

  protected patch(changes: Partial<CategoryDraft>): void {
    this.draft.update((draft) => ({ ...draft, ...changes }));
  }
}
