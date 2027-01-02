import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthLoginRequest } from '../../../../../shared/contracts';
import { LogoComponent } from '../../../../../shared/ui/logo.component';

/** Formulario para entrar al panel. */
@Component({
  selector: 'app-login-card',
  imports: [FormsModule, RouterLink, LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login-card.component.html',
  styleUrl: './login-card.component.scss',
})
export class LoginCardComponent {
  readonly loading = input(false);
  readonly sessionExpired = input(false);
  readonly error = input<string | null>(null);
  readonly isDark = input.required<boolean>();
  readonly themeToggled = output<void>();
  readonly login = output<AuthLoginRequest>();

  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly showPassword = signal(false);

  protected submit(): void {
    this.login.emit({ email: this.email().trim(), password: this.password() });
  }
}
