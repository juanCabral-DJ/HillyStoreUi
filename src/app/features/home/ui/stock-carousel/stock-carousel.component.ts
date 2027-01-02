import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Skeleton } from 'primeng/skeleton';
import { ProductListItemDto } from '../../../../shared/contracts';
import { LoadErrorComponent, ProductCardComponent } from '../../../../shared/ui';
import { LoadState } from '../../../../shared/utils';

const VISIBLE_ON_DESKTOP = 4;

/** Prendas destacadas del inicio. */
@Component({
  selector: 'app-stock-carousel',
  imports: [RouterLink, Skeleton, ProductCardComponent, LoadErrorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stock-carousel.component.html',
  styleUrl: './stock-carousel.component.scss',
})
export class StockCarouselComponent {
  readonly state = input.required<LoadState<ProductListItemDto[]>>();
  readonly retry = output<void>();
  readonly order = output<ProductListItemDto>();

  protected readonly products = computed(() => {
    const state = this.state();
    return state.status === 'ready' ? state.data : [];
  });
  protected readonly hasArrows = computed(() => this.products().length > VISIBLE_ON_DESKTOP);
  private readonly row = viewChild<ElementRef<HTMLElement>>('row');

  /** Avanza o retrocede una pantalla de prendas */
  protected scrollRow(direction: 1 | -1): void {
    const row = this.row()?.nativeElement;
    row?.scrollBy({ left: direction * row.clientWidth });
  }
}
