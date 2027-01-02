import { Component, inject } from '@angular/core';
import { AuthService } from '../../../../core/auth';
import { SeoService } from '../../../../core/seo';
import { PageHeaderComponent } from '../../ui';
import { PasswordStore } from './data/password.store';
import { PasswordFormComponent } from './ui/password-form.component';

/** Página de contraseña: conecta el store con el formulario. */
@Component({
  selector: 'app-admin-password',
  imports: [PageHeaderComponent, PasswordFormComponent],
  providers: [PasswordStore],
  templateUrl: './admin-password.component.html',
  styleUrl: './admin-password.component.scss',
})
export class AdminPasswordComponent {
  protected readonly store = inject(PasswordStore);
  protected readonly auth = inject(AuthService);

  constructor() {
    inject(SeoService).setPageSeo({
      title: 'Contraseña · Panel Admin | HillyStore',
      noIndex: true,
    });
  }
}
