import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Botones de editar y eliminar de una fila del panel. */
@Component({
  selector: 'hs-row-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="edit"
      [title]="'Editar ' + kind()"
      [attr.aria-label]="'Editar ' + name()"
      (click)="edit.emit()"
    >
      <i class="pi pi-pencil" aria-hidden="true"></i>
    </button>
    <button
      type="button"
      class="delete"
      [title]="'Eliminar ' + kind()"
      [attr.aria-label]="'Eliminar ' + name()"
      (click)="remove.emit()"
    >
      <i class="pi pi-trash" aria-hidden="true"></i>
    </button>
  `,
  styles: `
    :host {
      display: inline-flex;
      gap: 0.4rem;
    }
    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.75rem;
      height: 2.75rem;
      border: 1px solid var(--hs-border);
      border-radius: 0.45rem;
      background: var(--hs-surface);
      color: var(--hs-text-soft);
      cursor: pointer;
      transition: all 0.2s;
    }
    .edit:hover {
      border-color: var(--p-primary-color);
      color: var(--p-primary-color);
    }
    .delete:hover {
      border-color: var(--hs-danger);
      color: var(--hs-danger);
    }
  `,
})
export class RowActionsComponent {
  /** Qué es la fila: "prenda", "categoría"... */
  readonly kind = input.required<string>();
  /** Nombre de la fila, para distinguir sus botones al leerlos en voz alta */
  readonly name = input.required<string>();
  readonly edit = output<void>();
  readonly remove = output<void>();
}
