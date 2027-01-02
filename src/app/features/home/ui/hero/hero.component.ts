import { IMAGE_LOADER, ImageLoaderConfig, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SheinLinkBoxComponent } from '../../../../shared/ui';

const HERO_FULL_WIDTH = 825;

/** Versiones WebP generadas en public/images: hero-340.webp … hero-825.webp */
const heroLoader = ({ src, width }: ImageLoaderConfig) =>
  `/images/${src}-${width ?? HERO_FULL_WIDTH}.webp`;

/** Portada del inicio. */
@Component({
  selector: 'app-hero',
  imports: [RouterLink, NgOptimizedImage, SheinLinkBoxComponent],
  providers: [{ provide: IMAGE_LOADER, useValue: heroLoader }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
})
export class HeroComponent {
  /** Plazo de entrega de Shein, ej. "15 a 20 días" */
  readonly deliveryDays = input.required<string>();
  /** Link de Shein pegado en el recuadro */
  readonly sheinStarted = output<string>();
}
