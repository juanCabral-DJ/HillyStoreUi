import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StoreSettingsDto } from '../../../../shared/contracts';
import { LogoComponent } from '../../../../shared/ui/logo.component';

/** Pie de la tienda: enlaces, ubicación y redes. */
@Component({
  selector: 'app-public-footer',
  imports: [RouterLink, LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './public-footer.component.html',
  styleUrl: './public-footer.component.scss',
})
export class PublicFooterComponent {
  readonly settings = input.required<StoreSettingsDto>();
  /** Plazo de entrega de Shein, ej. "15 a 20 días" */
  readonly deliveryDays = input.required<string>();
  /** Horario, ej. "9:00 a.m. – 5:00 p.m." */
  readonly hours = input.required<string>();

  protected readonly currentYear = new Date().getFullYear();

  protected readonly hasSocials = computed(() => {
    const s = this.settings();
    return Boolean(s.instagramUrl || s.facebookUrl || s.tikTokUrl);
  });
}
