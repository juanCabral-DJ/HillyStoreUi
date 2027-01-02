import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Aviso de fallo de carga con reintento; distingue "falló" de "no hay resultados". */
@Component({
  selector: 'hs-load-error',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="box" role="alert">
      <i class="pi pi-wifi" aria-hidden="true"></i>
      <p>{{ message() }}</p>
      <button type="button" (click)="retry.emit()">
        <i class="pi pi-refresh" aria-hidden="true"></i> Reintentar
      </button>
    </div>
  `,
  styles: `
    .box {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.85rem;
      padding: 2.5rem 1.25rem;
      text-align: center;
      border: 1px dashed var(--hs-border-strong);
      border-radius: 1rem;
      background: var(--hs-surface);
      color: var(--hs-text-soft);
    }
    .box > .pi {
      font-size: 1.75rem;
      color: var(--p-primary-color);
    }
    p {
      margin: 0;
    }
    button {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      min-height: 2.75rem;
      padding: 0 1.25rem;
      border: 0;
      border-radius: var(--hs-radius);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
      background: var(--p-primary-color);
      color: var(--p-primary-contrast-color);
    }
  `,
})
export class LoadErrorComponent {
  readonly message = input('No pudimos cargar esta información. Revisa tu conexión.');
  readonly retry = output<void>();
}
