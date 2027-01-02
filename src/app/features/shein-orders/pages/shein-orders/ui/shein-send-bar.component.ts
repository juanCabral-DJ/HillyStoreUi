import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Botón de enviar con lo que falta; fijo en pantallas pequeñas. */
@Component({
  selector: 'app-shein-send-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shein-send-bar.component.html',
  styleUrl: './shein-send-bar.component.scss',
})
export class SheinSendBarComponent {
  readonly units = input.required<number>();
  readonly missingCount = input(0);
  readonly notice = input<string | null>(null);
  readonly send = output<void>();
}
