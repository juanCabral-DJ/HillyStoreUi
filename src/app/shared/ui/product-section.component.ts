import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { ProductListItemDto } from '../contracts';
import { ProductCardComponent } from './product-card/product-card.component';

/** Título con "Ver todo" y una cuadrícula corta de prendas. El contenido del medio es para sus avisos. */
@Component({
  selector: 'hs-product-section',
  imports: [RouterLink, ProductCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="head">
      <h2 class="hs-section-title">{{ heading() }}</h2>
      <a class="hs-more-link" routerLink="/catalogo" [queryParams]="linkParams()">
        Ver todo <i class="pi pi-arrow-right" aria-hidden="true"></i>
      </a>
    </div>
    <ng-content />
    @if (products().length > 0) {
      <ul class="hs-product-grid">
        @for (product of products(); track product.id) {
          <li><hs-product-card [product]="product" /></li>
        }
      </ul>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    .head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0 1.25rem;
      margin-bottom: 1.25rem;
    }
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    /* Cuatro por fila: las listas cortas quedan completas */
    @media (min-width: 1024px) {
      ul {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
    }
    /* En el teléfono bastan dos filas; el resto está en "Ver todo" */
    @media (max-width: 767px) {
      li:nth-child(n + 5) {
        display: none;
      }
    }
  `,
})
export class ProductSectionComponent {
  readonly heading = input.required<string>();
  readonly products = input.required<readonly ProductListItemDto[]>();
  /** Filtros del catálogo al que lleva "Ver todo" */
  readonly linkParams = input<Params>({});
}
