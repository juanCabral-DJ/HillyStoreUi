import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductDetailDto } from '../../../../../shared/contracts';

/** Ruta Inicio > Catálogo > Categoría > Prenda. */
@Component({
  selector: 'app-product-breadcrumbs',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-breadcrumbs.component.html',
  styleUrl: './product-breadcrumbs.component.scss',
})
export class ProductBreadcrumbsComponent {
  /** null mientras carga o si no existe */
  readonly product = input.required<Pick<
    ProductDetailDto,
    'name' | 'categoryName' | 'categorySlug'
  > | null>();
}
