import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Mensaje centrado para "no hay resultados" y "no existe". Los botones van con el atributo `actions`. */
@Component({
  selector: 'hs-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <i [class]="icon()" aria-hidden="true"></i>
    <p class="title" role="heading" [attr.aria-level]="level()">{{ heading() }}</p>
    <p><ng-content /></p>
    <div class="actions"><ng-content select="[actions]" /></div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      padding: 4rem 1.25rem;
      text-align: center;
    }
    i {
      font-size: 2.5rem;
      color: var(--p-primary-color);
    }
    p {
      margin: 0;
      max-width: 32rem;
      color: var(--hs-text-muted);
    }
    p.title {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--hs-text);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.75rem;
      margin-top: 0.5rem;
    }
  `,
})
export class EmptyStateComponent {
  readonly icon = input('pi pi-search');
  readonly heading = input.required<string>();
  readonly level = input(1);
}
