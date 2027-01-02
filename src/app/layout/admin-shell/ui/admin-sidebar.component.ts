import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LogoComponent } from '../../../shared/ui/logo.component';
import { AdminNavGroup } from '../../interface/navitem.interface';

/** Menú del panel, por grupos desplegables. En el teléfono se abre encima del contenido. */
@Component({
  selector: 'app-admin-sidebar',
  imports: [RouterLink, RouterLinkActive, LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'open() && closed.emit()' },
  templateUrl: './admin-sidebar.component.html',
  styleUrl: './admin-sidebar.component.scss',
})
export class AdminSidebarComponent {
  readonly groups = input.required<AdminNavGroup[]>();
  /** Dirección actual: su grupo aparece desplegado */
  readonly url = input.required<string>();
  readonly userName = input<string | null>(null);
  readonly isDark = input.required<boolean>();
  readonly open = input(false);

  readonly closed = output<void>();
  readonly themeToggled = output<void>();
  readonly loggedOut = output<void>();

  protected readonly currentGroup = computed(() =>
    this.groups().find((g) => g.items.some((i) => this.url().startsWith(i.routerLink))),
  );
}
