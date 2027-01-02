import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { getApiErrorMessage } from '../../../../core/api';
import { AuthService } from '../../../../core/auth';
import { SeoService } from '../../../../core/seo';
import { ThemeService } from '../../../../core/theme';
import { AuthLoginRequest } from '../../../../shared/contracts';
import { LoginCardComponent } from './ui/login-card.component';

/** Página de entrada al panel: abre la sesión y vuelve a la página que se pidió. */
@Component({
  selector: 'app-admin-login',
  imports: [LoginCardComponent],
  template: `
    <app-login-card
      [loading]="isLoading()"
      [sessionExpired]="sessionExpired()"
      [error]="errorMessage()"
      [isDark]="theme.isDark()"
      (themeToggled)="theme.toggle()"
      (login)="login($event)"
    />
  `,
})
export class AdminLoginComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly theme = inject(ThemeService);
  private readonly seo = inject(SeoService);

  readonly isLoading = signal<boolean>(false);
  readonly sessionExpired = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  private returnUrl: string = '/admin/productos';

  ngOnInit(): void {
    this.seo.setPageSeo({
      title: 'Acceso Administración | HillyStore',
      noIndex: true,
    });

    const params = this.route.snapshot.queryParamMap;
    this.sessionExpired.set(params.has('expired'));
    const queryReturn = params.get('returnUrl');
    if (queryReturn?.startsWith('/admin/')) {
      this.returnUrl = queryReturn;
    }

    if (this.auth.isAuthenticated()) {
      void this.router.navigateByUrl(this.returnUrl);
    }
  }

  login(credentials: AuthLoginRequest): void {
    if (!credentials.email || !credentials.password) {
      this.errorMessage.set('Por favor completa todos los campos.');
      return;
    }

    if (this.isLoading()) return;
    this.isLoading.set(true);
    this.sessionExpired.set(false);
    this.errorMessage.set(null);

    this.auth.login(credentials).subscribe({
      next: () => {
        this.isLoading.set(false);
        void this.router.navigateByUrl(this.returnUrl);
      },
      error: (err: unknown) => {
        this.isLoading.set(false);
        this.errorMessage.set(
          getApiErrorMessage(err, 'No pudimos iniciar sesión. Inténtalo de nuevo.'),
        );
      },
    });
  }
}
