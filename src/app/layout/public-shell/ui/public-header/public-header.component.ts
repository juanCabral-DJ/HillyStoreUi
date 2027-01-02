import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';
import { DrawerModule } from 'primeng/drawer';
import { NavItem } from '../../../interface/navitem.interface';

const PAGE_MATCH: IsActiveMatchOptions = {
  paths: 'subset',
  queryParams: 'ignored',
  fragment: 'ignored',
  matrixParams: 'ignored',
};

/** Cabecera de la tienda: logo, menú y tema. */
@Component({
  selector: 'app-public-header',
  imports: [RouterLink, RouterLinkActive, DrawerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './public-header.component.html',
  styleUrl: './public-header.component.scss',
})
export class PublicHeaderComponent {
  readonly isDark = input.required<boolean>();
  readonly depositPercentage = input.required<number>();
  readonly themeToggled = output<void>();

  protected readonly drawerVisible = signal(false);

  protected readonly pageMatch = PAGE_MATCH;
  /** Los enlaces a secciones del inicio solo se marcan si coincide el ancla */
  protected readonly fragmentMatch: IsActiveMatchOptions = {
    ...PAGE_MATCH,
    paths: 'exact',
    fragment: 'exact',
  };

  protected readonly navItems: NavItem[] = [
    { label: 'Pedidos Shein', routerLink: '/pedidos-shein', priority: true },
    { label: 'Catálogo', routerLink: '/catalogo' },
    { label: 'Cómo pedir', routerLink: '/', fragment: 'como-pedir' },
    { label: 'Contacto', routerLink: '/', fragment: 'visitanos' },
  ];
}
