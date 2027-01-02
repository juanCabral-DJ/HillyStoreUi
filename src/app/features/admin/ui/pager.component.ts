import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';

/** Anterior / Siguiente de una lista del panel. */
@Component({
  selector: 'hs-pager',
  imports: [ButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'navigation' },
  template: `
    <p-button
      icon="pi pi-chevron-left"
      severity="secondary"
      ariaLabel="Página anterior"
      [disabled]="page() <= 1"
      (onClick)="pageChange.emit(page() - 1)"
    />
    <span role="status">
      Página {{ page() }} de {{ totalPages() }} · {{ totalCount() }} {{ noun() }}
    </span>
    <p-button
      icon="pi pi-chevron-right"
      severity="secondary"
      ariaLabel="Página siguiente"
      [disabled]="page() >= totalPages()"
      (onClick)="pageChange.emit(page() + 1)"
    />
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.85rem;
      font-size: 0.88rem;
      color: var(--hs-text-muted);
    }
  `,
})
export class PagerComponent {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly totalCount = input.required<number>();
  /** Qué se cuenta, en plural: "prendas" */
  readonly noun = input.required<string>();
  readonly pageChange = output<number>();
}
