import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Motivo por el que no se guardó. En formularios largos queda a la vista sin tener que bajar. */
@Component({
  selector: 'hs-form-error',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'alert' },
  template: `
    <i class="pi pi-exclamation-triangle" aria-hidden="true"></i>
    <span>{{ message() }}</span>
  `,
  styles: `
    :host {
      position: sticky;
      bottom: 0;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      border: 1px solid var(--hs-danger-line);
      border-radius: 0.65rem;
      font-size: 0.88rem;
      /* Base opaca: en oscuro el rojo suave es translúcido y queda sobre el formulario */
      background: linear-gradient(var(--hs-danger-soft), var(--hs-danger-soft)) var(--hs-surface);
      color: var(--hs-danger);
    }
  `,
})
export class FormErrorComponent {
  readonly message = input.required<string>();
}
