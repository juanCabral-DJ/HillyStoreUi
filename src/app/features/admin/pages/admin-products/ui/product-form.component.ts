import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Audience, CategoryDto } from '../../../../../shared/contracts';
import {
  MAX_NAME,
  ProductDraft,
  SavedProduct,
  categoriesFor,
  categoryUsesSizes,
  withAudience,
  withCategory,
} from '../data/product-draft';
import { AvailabilitySwitchComponent } from './availability-switch.component';
import { ProductPhotosFieldComponent } from './product-photos-field.component';
import { ProductSizesFieldComponent } from './product-sizes-field.component';

/** Campos de una prenda. */
@Component({
  selector: 'app-product-form',
  imports: [
    AvailabilitySwitchComponent,
    FormsModule,
    ProductPhotosFieldComponent,
    ProductSizesFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss',
})
export class ProductFormComponent {
  readonly draft = model.required<ProductDraft>();
  readonly categories = input.required<CategoryDto[]>();
  /** La prenda guardada, o null si es nueva */
  readonly saved = input<SavedProduct | null>(null);
  readonly busy = input(false);

  protected readonly options = computed(() =>
    categoriesFor(this.draft().audience, this.categories(), this.saved()),
  );
  protected readonly usesSizes = computed(() =>
    categoryUsesSizes(this.draft().categoryId, this.categories()),
  );
  protected readonly maxName = MAX_NAME;

  protected patch(changes: Partial<ProductDraft>): void {
    this.draft.update((draft) => ({ ...draft, ...changes }));
  }

  protected changeAudience(audience: Audience): void {
    this.draft.update((draft) => withAudience(draft, audience, this.categories(), this.saved()));
  }

  protected changeCategory(id: number | null): void {
    this.draft.update((draft) => withCategory(draft, id, this.categories()));
  }
}
