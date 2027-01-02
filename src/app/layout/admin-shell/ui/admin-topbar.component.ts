import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Barra superior del panel: menú, tema y sesión. */
@Component({
  selector: 'app-admin-topbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-topbar.component.html',
  styleUrl: './admin-topbar.component.scss',
})
export class AdminTopbarComponent {
  readonly userName = input<string | null>(null);
  readonly isDark = input.required<boolean>();
  readonly menuToggled = output<void>();
  readonly themeToggled = output<void>();
  readonly loggedOut = output<void>();
}
