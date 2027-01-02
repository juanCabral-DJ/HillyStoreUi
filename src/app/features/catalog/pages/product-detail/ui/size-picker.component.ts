import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ProductSizeDto } from '../../../../../shared/contracts';
import { joinSizes } from '../data/product-inquiries';

/** Selector de talla de la ficha. */
@Component({
  selector: 'app-size-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './size-picker.component.html',
  styleUrl: './size-picker.component.scss',
})
export class SizePickerComponent {
  readonly sizes = input.required<ProductSizeDto[]>();
  readonly selected = input<string | null>(null);
  readonly soldOut = input<string[]>([]);
  /** Muestra el aviso de que falta elegir */
  readonly missing = input(false);
  readonly picked = output<string>();
  readonly askRestock = output<void>();

  protected readonly soldOutNote = computed(() => {
    const sizes = this.soldOut();
    if (sizes.length === 0) return null;
    return sizes.length === 1
      ? `La talla ${sizes[0]} está agotada.`
      : `Las tallas ${joinSizes(sizes)} están agotadas.`;
  });
}
