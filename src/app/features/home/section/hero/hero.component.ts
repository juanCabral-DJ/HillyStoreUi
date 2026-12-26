import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SettingsService, WhatsappService } from '../../../../core';
import { IMAGE_LOADER, ImageLoaderConfig, NgOptimizedImage } from '@angular/common';

const HERO_FULL_WIDTH = 825;

/** Versiones WebP generadas en public/images: hero-340.webp … hero-825.webp */
const heroLoader = ({ src, width }: ImageLoaderConfig) =>
  `/images/${src}-${width ?? HERO_FULL_WIDTH}.webp`;

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterLink, NgOptimizedImage],
  providers: [{ provide: IMAGE_LOADER, useValue: heroLoader }],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
})
export class HeroComponent {
  protected readonly settingsService = inject(SettingsService);
  protected readonly settings = this.settingsService.settings;
  private readonly whatsapp = inject(WhatsappService);

  protected onOrderWhatsApp(): void {
    this.whatsapp.openGeneralInquiry('¡Hola HillyStore! Me gustaría hacer un pedido.');
  }
}
