import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Logo de la tienda. El tamaño lo da el `height` (corto) o `width` (completo) del elemento,
 * y las líneas toman el color del texto, así sirve sobre fondos claros y oscuros.
 */
@Component({
  selector: 'hs-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant() === 'short') {
      <svg viewBox="0 0 141 38" role="img" aria-label="Hillystore">
        <use href="/images/logo.svg#corto" />
      </svg>
    } @else {
      <svg viewBox="0 0 504 516" role="img" aria-label="Hillystore, tienda de ropa">
        <use href="/images/logo.svg#completo" />
      </svg>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-shrink: 0;
    }
    svg {
      width: 100%;
      height: 100%;
    }
  `,
})
export class LogoComponent {
  /** `short`: mariposa y nombre en una línea. `full`: logo completo con el lema. */
  readonly variant = input<'short' | 'full'>('short');
}
