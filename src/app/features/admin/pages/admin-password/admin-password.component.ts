import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ApiClient, getApiErrorMessage } from '../../../../core/api';
import { AuthService } from '../../../../core/auth';
import { NotifyService } from '../../../../core/notify';
import { SeoService } from '../../../../core/seo';
import { validatePasswordChange } from './password-validation';

@Component({
  selector: 'app-admin-password',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './admin-password.component.html',
  styleUrl: './admin-password.component.scss',
})
export class AdminPasswordComponent {
  private readonly api = inject(ApiClient);
  private readonly notify = inject(NotifyService);
  protected readonly auth = inject(AuthService);

  readonly current = signal('');
  readonly next = signal('');
  readonly confirmation = signal('');
  readonly showPasswords = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    inject(SeoService).setPageSeo({
      title: 'Contraseña · Panel Admin | HillyStore',
      noIndex: true,
    });
  }

  onSave(): void {
    if (this.saving()) return; // doble clic
    const problem = validatePasswordChange(this.current(), this.next(), this.confirmation());
    this.errorMessage.set(problem);
    if (problem) return;

    this.saving.set(true);
    this.api
      .changePassword({ currentPassword: this.current(), newPassword: this.next() })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.current.set('');
          this.next.set('');
          this.confirmation.set('');
          this.notify.success('Contraseña cambiada');
        },
        error: (error: unknown) =>
          this.errorMessage.set(
            `No se cambió la contraseña. ${getApiErrorMessage(error, 'Revisa tu conexión e inténtalo de nuevo.')}`,
          ),
      });
  }
}
