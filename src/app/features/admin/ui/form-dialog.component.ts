import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FormErrorComponent } from './form-error.component';

/** Ventana con formulario para crear o editar. Los campos van dentro; bloqueada mientras `saving`. */
@Component({
  selector: 'hs-form-dialog',
  imports: [ButtonModule, DialogModule, FormErrorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p-dialog
      [visible]="visible()"
      (visibleChange)="closed.emit()"
      [modal]="true"
      [draggable]="false"
      [closable]="!saving()"
      [closeOnEscape]="!saving()"
      [header]="heading()"
      [style]="style()"
    >
      <form
        class="hs-form"
        ngNoForm
        novalidate
        (submit)="$event.preventDefault(); submitted.emit()"
      >
        <ng-content />
        @if (error(); as message) {
          <hs-form-error [message]="message" />
        }
        <!-- Sin un botón submit dentro, Enter no envía el formulario -->
        <button type="submit" hidden></button>
      </form>

      <ng-template #footer>
        <p-button
          label="Cancelar"
          severity="secondary"
          [disabled]="saving()"
          (onClick)="closed.emit()"
        />
        <p-button
          [label]="saveLabel()"
          icon="pi pi-save"
          [loading]="saving()"
          (onClick)="submitted.emit()"
        />
      </ng-template>
    </p-dialog>
  `,
  styles: `
    .hs-form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
  `,
})
export class FormDialogComponent {
  readonly visible = input.required<boolean>();
  readonly heading = input.required<string>();
  readonly saveLabel = input.required<string>();
  readonly width = input('28rem');
  readonly saving = input(false);
  readonly error = input<string | null>(null);
  readonly submitted = output<void>();
  readonly closed = output<void>();

  protected readonly style = computed(() => ({
    width: this.width(),
    maxWidth: 'calc(100vw - 2rem)',
  }));
}
