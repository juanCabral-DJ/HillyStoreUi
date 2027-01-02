import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LogoComponent } from '../../../shared/ui/logo.component';

/** Barra superior del panel. Solo en el teléfono: en la computadora todo está en el menú. */
@Component({
  selector: 'app-admin-topbar',
  imports: [LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-topbar.component.html',
  styleUrl: './admin-topbar.component.scss',
})
export class AdminTopbarComponent {
  readonly menuOpen = input(false);
  readonly isDark = input.required<boolean>();
  readonly menuToggled = output<void>();
  readonly themeToggled = output<void>();
}
