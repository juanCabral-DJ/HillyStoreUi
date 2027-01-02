import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Skeleton } from 'primeng/skeleton';
import { CategoryDto, HomeCategoryCard } from '../../../../shared/contracts';
import {
  ImgFallbackDirective,
  LoadErrorComponent,
  PRODUCT_PLACEHOLDER,
} from '../../../../shared/ui';
import { LoadState } from '../../../../shared/utils';

/** Máximo en el inicio (en móvil el CSS muestra solo 6) */
const MAX_CARDS = 8;

/** Accesos por categoría del inicio. */
@Component({
  selector: 'app-categories',
  imports: [RouterLink, Skeleton, ImgFallbackDirective, LoadErrorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.scss',
})
export class CategoriesComponent {
  readonly state = input.required<LoadState<CategoryDto[]>>();
  readonly retry = output<void>();

  protected readonly categories = computed<HomeCategoryCard[]>(() => {
    const state = this.state();
    if (state.status !== 'ready') return [];
    return state.data
      .filter((cat) => cat.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .slice(0, MAX_CARDS)
      .map((cat) => ({
        id: cat.id,
        title: cat.name,
        slug: cat.slug,
        routeQuery: { categoria: cat.slug },
        imageUrl: cat.imageUrl || PRODUCT_PLACEHOLDER,
      }));
  });
}
