import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Aviso de "cargando" del panel. */
@Component({
  selector: 'hs-loading-message',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'status' },
  template: `
    <i class="pi pi-spin pi-spinner" aria-hidden="true"></i>
    <span>{{ message() }}</span>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      padding: 3rem 1.5rem;
      text-align: center;
      color: var(--hs-text-muted);
    }
    i {
      font-size: 1.75rem;
    }
  `,
})
export class LoadingMessageComponent {
  readonly message = input.required<string>();
}
