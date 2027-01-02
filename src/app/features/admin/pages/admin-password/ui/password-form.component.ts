import { ChangeDetectionStrategy, Component, input, model, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormErrorComponent } from '../../../ui';
import { PasswordDraft } from '../data/password-validation';

/** Formulario para cambiar la contraseña del panel. */
@Component({
  selector: 'app-password-form',
  imports: [FormsModule, FormErrorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './password-form.component.html',
  styleUrl: './password-form.component.scss',
})
export class PasswordFormComponent {
  readonly draft = model.required<PasswordDraft>();
  readonly email = input.required<string>();
  readonly saving = input(false);
  readonly error = input<string | null>(null);
  readonly submitted = output<void>();

  protected readonly showPasswords = signal(false);

  protected patch(changes: Partial<PasswordDraft>): void {
    this.draft.update((draft) => ({ ...draft, ...changes }));
  }
}
