import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';

/** Confirmación de borrado del panel. Se queda abierta y bloqueada mientras `busy`. */
@Component({
  selector: 'hs-confirm-dialog',
  imports: [ButtonModule, DialogModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p-dialog
      [visible]="visible()"
      (visibleChange)="!busy() && cancelled.emit()"
      [modal]="true"
      [draggable]="false"
      [closable]="!busy()"
      [closeOnEscape]="!busy()"
      [header]="title()"
      [style]="{ width: '26rem', maxWidth: 'calc(100vw - 2rem)' }"
    >
      <p style="margin: 0"><ng-content /></p>
      <ng-template #footer>
        <p-button
          label="Cancelar"
          severity="secondary"
          [disabled]="busy()"
          (onClick)="cancelled.emit()"
        />
        <p-button
          label="Eliminar"
          icon="pi pi-trash"
          severity="danger"
          [loading]="busy()"
          (onClick)="confirmed.emit()"
        />
      </ng-template>
    </p-dialog>
  `,
})
export class ConfirmDialogComponent {
  readonly visible = input.required<boolean>();
  readonly title = input.required<string>();
  readonly busy = input(false);
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
