import { Component, inject, signal } from '@angular/core';
import { IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';
import { DrawerModule } from 'primeng/drawer';
import { SettingsService, ThemeService } from '../../../core';
import { NavItem } from '../../interface/navitem.interface';

const PAGE_MATCH: IsActiveMatchOptions = {
  paths: 'subset',
  queryParams: 'ignored',
  fragment: 'ignored',
  matrixParams: 'ignored',
};

@Component({
  selector: 'app-public-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, DrawerModule],
  templateUrl: './public-header.component.html',
  styleUrl: './public-header.component.scss',
})
export class PublicHeaderComponent {
  protected readonly theme = inject(ThemeService);
  protected readonly settingsService = inject(SettingsService);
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
