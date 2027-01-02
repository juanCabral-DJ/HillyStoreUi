import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StoreSettingsDto } from '../../../../../shared/contracts';

/** Campos de los ajustes de la tienda: contacto, condiciones de Shein y redes. */
@Component({
  selector: 'app-settings-form',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './settings-form.component.html',
  styleUrl: './settings-form.component.scss',
})
export class SettingsFormComponent {
  readonly settings = model.required<StoreSettingsDto>();

  protected patch(changes: Partial<StoreSettingsDto>): void {
    this.settings.update((settings) => ({ ...settings, ...changes }));
  }
}
