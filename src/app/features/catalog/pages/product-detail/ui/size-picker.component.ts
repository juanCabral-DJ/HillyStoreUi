import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ProductSizeDto } from '../../../../../shared/contracts';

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
  /** Muestra el aviso de que falta elegir */
  readonly missing = input(false);
  readonly picked = output<string>();
}
