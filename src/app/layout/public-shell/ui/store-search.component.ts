import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Buscador de la cabecera. Avisa con el texto al pulsar Intro; vacío quita la búsqueda. */
@Component({
  selector: 'app-store-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form role="search" (submit)="search($event, field)">
      <i class="pi pi-search" aria-hidden="true"></i>
      <input
        #field
        type="search"
        [value]="value()"
        enterkeyhint="search"
        autocomplete="off"
        placeholder="Buscar ropa"
        aria-label="Buscar ropa"
      />
    </form>
  `,
  styles: `
    form {
      position: relative;
      width: 100%;
    }
    i {
      position: absolute;
      left: 0.9rem;
      top: 50%;
      transform: translateY(-50%);
      color: var(--hs-text-muted);
      pointer-events: none;
    }
    input {
      width: 100%;
      min-height: 2.75rem;
      padding: 0 1rem 0 2.6rem;
      border: 1px solid transparent;
      border-radius: var(--hs-radius);
      background: var(--hs-surface-muted);
      color: var(--hs-text);
      font: inherit;
      font-size: 1rem; /* menos de 16px hace zoom en iPhone */
    }
    input::placeholder {
      color: var(--hs-text-muted);
      opacity: 1;
    }
  `,
})
export class StoreSearchComponent {
  /** Búsqueda aplicada en el catálogo */
  readonly value = input('');
  readonly searched = output<string>();

  protected search(event: Event, field: HTMLInputElement): void {
    event.preventDefault();
    const text = field.value.trim();
    if (text === this.value()) return;
    field.blur(); // esconde el teclado del teléfono
    this.searched.emit(text);
  }
}
