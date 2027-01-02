import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Invitación a encargar en Shein lo que no está en stock. */
@Component({
  selector: 'app-shein-notice',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shein-notice.component.html',
  styleUrl: './shein-notice.component.scss',
})
export class SheinNoticeComponent {
  readonly depositPercentage = input.required<number>();
  /** Plazo de entrega, ej. "15 a 20 días" */
  readonly deliveryDays = input.required<string>();
}
