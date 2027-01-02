import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ActiveFilter, FilterParam } from '../data/filter-groups';

/** Filtros aplicados: cada uno se quita por separado o todos a la vez. */
@Component({
  selector: 'app-active-filters',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (filter of filters(); track filter.param) {
      <button
        type="button"
        [attr.aria-label]="'Quitar filtro ' + filter.label"
        (click)="removed.emit(filter.param)"
      >
        <span>{{ filter.label }}</span>
        <i class="pi pi-times" aria-hidden="true"></i>
      </button>
    }
    @if (filters().length > 0) {
      <button type="button" class="all" (click)="cleared.emit()">Ver toda la ropa</button>
    }
  `,
  styles: `
    :host {
      display: contents;
    }
    button {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      max-width: 100%;
      min-height: 2.75rem;
      padding: 0 0.9rem;
      border: 0;
      border-radius: var(--hs-radius);
      background: var(--hs-pale);
      color: var(--hs-text);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover {
      background: var(--hs-surface-muted);
    }
    span {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
    i {
      font-size: 0.75rem;
    }
    .all {
      background: none;
      text-decoration: underline;
      text-underline-offset: 4px;
    }
  `,
})
export class ActiveFiltersComponent {
  readonly filters = input.required<ActiveFilter[]>();
  readonly removed = output<FilterParam>();
  readonly cleared = output<void>();
}
