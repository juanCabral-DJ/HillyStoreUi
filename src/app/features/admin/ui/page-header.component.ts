import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Título de una página del panel. El botón principal va dentro de la etiqueta. */
@Component({
  selector: 'hs-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <h1>{{ heading() }}</h1>
      <p>{{ subtitle() }}</p>
    </div>
    <ng-content />
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    h1 {
      margin-bottom: 0.25rem;
      font-size: 1.6rem;
      font-weight: 800;
      color: var(--hs-text);
    }
    p {
      margin: 0;
      font-size: 0.88rem;
      color: var(--hs-text-muted);
    }
  `,
})
export class PageHeaderComponent {
  readonly heading = input.required<string>();
  readonly subtitle = input.required<string>();
}
