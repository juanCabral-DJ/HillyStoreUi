import { ChangeDetectionStrategy, Component, computed, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UpsertProductSizeInput } from '../../../../../shared/contracts';
import { MAX_SIZE_LENGTH, STANDARD_SIZES } from '../../../../../shared/utils';
import { addCustomSize, hasSize, toggleSize, toggleSizeStock } from '../data/product-sizes';

/** Tallas de una prenda y cuáles están agotadas. */
@Component({
  selector: 'app-product-sizes-field',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-sizes-field.component.html',
  styleUrl: './product-sizes-field.component.scss',
})
export class ProductSizesFieldComponent {
  readonly sizes = model.required<UpsertProductSizeInput[]>();

  /** Las habituales más las que ya tenga la prenda, para poder quitarlas */
  protected readonly options = computed(() => [
    ...new Set([...STANDARD_SIZES, ...this.sizes().map((s) => s.label)]),
  ]);
  /** Talla escrita a mano que aún no se agregó */
  readonly customSize = model('');
  protected readonly maxLength = MAX_SIZE_LENGTH;

  protected isSelected(label: string): boolean {
    return hasSize(this.sizes(), label);
  }

  protected toggle(label: string): void {
    this.sizes.update((sizes) => toggleSize(sizes, label));
  }

  protected toggleStock(label: string): void {
    this.sizes.update((sizes) => toggleSizeStock(sizes, label));
  }

  protected addCustom(): void {
    this.sizes.update((sizes) => addCustomSize(sizes, this.customSize()));
    this.customSize.set('');
  }
}
