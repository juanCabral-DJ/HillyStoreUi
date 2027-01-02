import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '../../core/auth';
import { ThemeService } from '../../core/theme';
import { ADMIN_NAV } from './admin-nav';
import { AdminSidebarComponent } from './ui/admin-sidebar.component';
import { AdminTopbarComponent } from './ui/admin-topbar.component';

/** Marco del panel: conecta la sesión y el tema con el menú y la barra superior. */
@Component({
  selector: 'app-admin-shell',
  imports: [AdminSidebarComponent, AdminTopbarComponent, RouterOutlet],
  templateUrl: './admin-shell.component.html',
  styleUrl: './admin-shell.component.scss',
})
export class AdminShellComponent {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(ThemeService);

  private readonly router = inject(Router);

  protected readonly nav = ADMIN_NAV;
  protected readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  protected readonly menuOpen = signal(false);
  protected readonly userName = computed(() => {
    const user = this.auth.user();
    return user && (user.displayName || user.email);
  });
}
