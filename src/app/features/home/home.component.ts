import { Component, DestroyRef, ElementRef, afterNextRender, effect, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ApiClient, SeoService, SettingsService } from '../../core';
import { createLoadable } from '../../shared/utils';
import { HeroComponent } from './section/hero/hero.component';
import { SheinStepsComponent } from './section/shein-steps/shein-steps.component';
import { StockCarouselComponent } from './section/stock-carousel/stock-carousel.component';
import { CategoriesComponent } from './section/categories/categories.component';
import { FaqAccordionComponent } from './section/faq-accordion/faq-accordion.component';
import { StoreLocationComponent } from './section/store-location/store-location.component';

/** Tiempo máximo que se espera a que terminen de cargar las secciones tras ir a un ancla */
const ANCHOR_SETTLE_MS = 3000;
const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown'] as const;

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    HeroComponent,
    SheinStepsComponent,
    StockCarouselComponent,
    CategoriesComponent,
    FaqAccordionComponent,
    StoreLocationComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private readonly api = inject(ApiClient);
  private readonly seo = inject(SeoService);
  private readonly settings = inject(SettingsService);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly fragment$ = inject(ActivatedRoute).fragment;
  private stopAligning?: () => void;

  // Los datos se piden aquí y no en cada sección: las secciones diferidas se hidratan
  // al hacer scroll, cuando la caché de transferencia del servidor ya caducó.
  protected readonly featured = createLoadable(() => this.api.getFeaturedProducts());
  protected readonly categories = createLoadable(() => this.api.getCategories());
  protected readonly faqs = createLoadable(() => this.api.getFaqs());

  constructor() {
    effect(() => {
      this.seo.setPageSeo({
        title: 'HillyStore · Tienda de ropa en Baní y Pedidos Shein',
        description: `Tienda de ropa en Baní, República Dominicana. Realiza pedidos de Shein con solo ${this.settings.depositPercentage()}% de anticipo o compra en nuestro catálogo en stock.`,
        canonicalPath: '/',
      });
      this.seo.setStoreSchema();
    });

    this.destroyRef.onDestroy(() => this.stopAligning?.());
    afterNextRender(() => {
      this.fragment$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((id) => {
        this.stopAligning?.();
        if (id) this.keepAligned(id);
      });
    });
  }

  /**
   * Al llegar desde otra página las secciones crecen mientras cargan y empujan el destino.
   * Lo mantiene en su sitio hasta que todo carga o la persona empieza a desplazarse.
   */
  private keepAligned(id: string): void {
    const target = this.host.querySelector(`#${CSS.escape(id)}`);
    if (!target) return;

    let initial = true; // el observador avisa una vez al empezar, sin que nada haya cambiado
    const observer = new ResizeObserver(() => {
      if (!initial) target.scrollIntoView({ behavior: 'instant' });
      initial = false;
    });
    const stop = () => {
      observer.disconnect();
      clearTimeout(timer);
      USER_SCROLL_EVENTS.forEach((event) => removeEventListener(event, stop));
    };
    const timer = setTimeout(stop, ANCHOR_SETTLE_MS);
    USER_SCROLL_EVENTS.forEach((event) => addEventListener(event, stop, { passive: true }));
    observer.observe(this.host);
    this.stopAligning = stop;
  }
}
