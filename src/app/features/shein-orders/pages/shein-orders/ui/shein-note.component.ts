import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Aviso con acciones: link repetido o deshacer. Los botones van con el atributo `actions`. */
@Component({
  selector: 'app-shein-note',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'status' },
  template: `
    <span><ng-content /></span>
    <span class="actions"><ng-content select="[actions]" /></span>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0 1rem;
      padding: 0.25rem 1rem;
      border: 1px solid var(--hs-border);
      border-radius: 0.75rem;
      background: var(--hs-surface);
      color: var(--hs-text);
      font-size: 0.875rem;
    }
    .actions {
      display: flex;
      gap: 1rem;
    }
  `,
})
export class SheinNoteComponent {}
