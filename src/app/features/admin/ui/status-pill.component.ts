import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Estado de una categoría o pregunta: visible en la tienda u oculta. */
@Component({
  selector: 'hs-status-pill',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.active]': 'active()' },
  template: `{{ active() ? 'Activa' : 'Oculta' }}`,
  styles: `
    :host {
      display: inline-block;
      padding: 0.2rem 0.6rem;
      border-radius: 9999px;
      font-size: 0.875rem;
      font-weight: 700;
      background: var(--hs-surface-muted);
      color: var(--hs-text-muted);
    }
    :host(.active) {
      background: var(--hs-success-soft);
      color: var(--hs-success);
    }
  `,
})
export class StatusPillComponent {
  readonly active = input.required<boolean>();
}
