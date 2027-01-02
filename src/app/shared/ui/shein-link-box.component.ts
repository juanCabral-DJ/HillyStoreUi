import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Recuadro para pegar un link de Shein y empezar el encargo. */
@Component({
  selector: 'hs-shein-link-box',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.dark]': 'dark()' },
  template: `
    <div>
      <h2>{{ heading() }}</h2>
      <p>Pega el link y te decimos el total en pesos.</p>
    </div>
    <form (submit)="submit($event, field)">
      <input
        #field
        type="text"
        inputmode="url"
        autocomplete="off"
        placeholder="Pega aquí el link"
        aria-label="Link de la prenda en Shein"
      />
      <button type="submit">Encargar</button>
    </form>
  `,
  styles: `
    :host {
      --box: var(--hs-pink);
      --ink: var(--hs-on-pink);
      --button: var(--hs-on-pink);
      --button-ink: #ffffff;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 1rem 2.5rem;
      padding: clamp(1.25rem, 3vw, 2rem);
      border-radius: 1rem;
      background: var(--box);
      color: var(--ink);
    }
    :host(.dark) {
      --box: #0b0b0c;
      --ink: #ffffff;
      --button: var(--hs-pink);
      --button-ink: var(--hs-on-pink);
    }
    div {
      flex: 1 1 16rem;
    }
    h2 {
      margin: 0 0 0.25rem;
      font-family: var(--hs-font-display);
      font-size: 1.5rem;
      font-weight: 700;
      line-height: 1.15;
    }
    p {
      margin: 0;
    }
    form {
      display: flex;
      flex: 1.3 1 18rem;
      flex-wrap: wrap;
      gap: 0.6rem;
    }
    input,
    button {
      min-height: 3rem;
      border: 1.5px solid #0b0b0c;
      border-radius: var(--hs-radius);
      font: inherit;
      font-size: 1rem; /* menos de 16px hace zoom en iPhone */
    }
    input {
      flex: 1 1 10rem;
      min-width: 0;
      padding: 0 1rem;
      background: #ffffff;
      color: #0b0b0c;
    }
    input::placeholder {
      color: #574f51;
      opacity: 1;
    }
    button {
      padding: 0 1.5rem;
      border-color: transparent;
      font-weight: 700;
      cursor: pointer;
      background: var(--button);
      color: var(--button-ink);
    }
    input:focus-visible,
    button:focus-visible {
      outline-color: var(--ink);
    }
  `,
})
export class SheinLinkBoxComponent {
  readonly heading = input('¿Viste algo en Shein?');
  /** Negro, para ponerlo sobre el rosa */
  readonly dark = input(false);
  /** Lo que se pegó, tal cual; puede venir vacío */
  readonly started = output<string>();

  protected submit(event: Event, field: HTMLInputElement): void {
    event.preventDefault();
    this.started.emit(field.value.trim());
  }
}
