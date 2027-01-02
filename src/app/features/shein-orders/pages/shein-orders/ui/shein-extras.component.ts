import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';

/** Nombre y nota opcionales del pedido. */
@Component({
  selector: 'app-shein-extras',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shein-extras.component.html',
  styleUrl: './shein-extras.component.scss',
})
export class SheinExtrasComponent {
  readonly customerName = model.required<string>();
  readonly generalNotes = model.required<string>();
  readonly open = input(false);
}
