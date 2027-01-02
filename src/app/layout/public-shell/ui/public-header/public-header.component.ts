import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';
import { DrawerModule } from 'primeng/drawer';
import { Audience, CategoryDto } from '../../../../shared/contracts';
import { LogoComponent } from '../../../../shared/ui/logo.component';
import { fitsAudience } from '../../../../shared/utils';
import { StoreSearchComponent } from '../store-search.component';

const AUDIENCES: readonly Audience[] = ['Mujeres', 'Hombres'];

/** Cabecera de la tienda: logo, menú, buscador y tema. */
@Component({
  selector: 'app-public-header',
  imports: [RouterLink, RouterLinkActive, DrawerModule, LogoComponent, StoreSearchComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './public-header.component.html',
  styleUrl: './public-header.component.scss',
})
export class PublicHeaderComponent {
  readonly isDark = input.required<boolean>();
  readonly categories = input<readonly CategoryDto[]>([]);
  /** El catálogo ya tiene su propio buscador */
  readonly showSearch = input(true);
  readonly themeToggled = output<void>();
  readonly searched = output<string>();

  protected readonly menuOpen = signal(false);

  protected readonly audiences = computed(() =>
    AUDIENCES.map((name) => ({
      name,
      categories: this.categories().filter((c) => fitsAudience(c, name)),
    })),
  );

  /** "Mujeres" sigue marcado al elegir una categoría o pasar de página */
  protected readonly audienceMatch: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'subset',
    fragment: 'ignored',
    matrixParams: 'ignored',
  };
}
