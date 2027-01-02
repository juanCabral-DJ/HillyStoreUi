import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  inject,
  input,
  output,
} from '@angular/core';
import { SheinFormItem } from '../../../../../shared/contracts';
import { RevealTarget, SheinItemChanges } from '../data/shein-order.store';
import { SheinItemComponent } from './shein-item.component';

/** Prendas del pedido de Shein. */
@Component({
  selector: 'app-shein-item-list',
  imports: [SheinItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'region', 'aria-labelledby': 'tu-pedido' },
  templateUrl: './shein-item-list.component.html',
  styleUrl: './shein-item-list.component.scss',
})
export class SheinItemListComponent {
  readonly items = input.required<SheinFormItem[]>();
  /** Ids de las prendas sin talla */
  readonly missingSizes = input<string[]>([]);
  /** Prenda que hay que poner a la vista */
  readonly reveal = input<RevealTarget | null>(null);

  readonly changed = output<{ id: string; changes: SheinItemChanges }>();
  readonly removed = output<string>();
  readonly cleared = output<void>();

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // Después de pintar: la prenda puede acabar de agregarse
    afterRenderEffect(() => {
      const target = this.reveal();
      if (!target) return;
      const row = host.querySelector<HTMLElement>(`[data-item="${target.id}"]`);
      row?.scrollIntoView({ block: target.focusSize ? 'center' : 'nearest' });
      if (target.focusSize) row?.querySelector('select')?.focus({ preventScroll: true });
    });
  }
}
