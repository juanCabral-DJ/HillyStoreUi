import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { WhatsappService } from '../../../core';

/** Movimiento mínimo para no reaccionar a temblores del dedo */
const SCROLL_THRESHOLD_PX = 8;

@Component({
  selector: 'app-whatsapp-fab',
  standalone: true,
  templateUrl: './whatsapp-fab.component.html',
  styleUrl: './whatsapp-fab.component.scss',
})
export class WhatsappFabComponent {
  protected readonly whatsapp = inject(WhatsappService);
  /** Al bajar se aparta para no tapar las prendas; en escritorio el CSS lo ignora */
  readonly tucked = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      let last = window.scrollY;
      const onScroll = () => {
        const y = window.scrollY;
        if (Math.abs(y - last) < SCROLL_THRESHOLD_PX) return;
        this.tucked.set(y > last && y > 0);
        last = y;
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));
    });
  }
}
