import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { AnimateOnScroll } from 'primeng/animateonscroll';
import {
  ApiClient,
  SeoService,
  SettingsService,
  SheinEntryService,
  WhatsappService,
} from '../../core';
import { createLoadable } from '../../shared/utils';
import { keepAligned } from './data/keep-aligned';
import { CategoriesComponent } from './ui/categories/categories.component';
import { FaqAccordionComponent } from './ui/faq-accordion/faq-accordion.component';
import { FeaturedProductsComponent } from './ui/featured-products/featured-products.component';
import { HeroComponent } from './ui/hero/hero.component';
import { SheinStepsComponent } from './ui/shein-steps/shein-steps.component';
import { StoreLocationComponent } from './ui/store-location/store-location.component';

/** Mensaje de WhatsApp del botón "Escribir" */
const STORE_QUESTION =
  '¡Hola HillyStore! Tengo una pregunta sobre sus prendas y pedidos que me gustaría consultar.';

/** Página de inicio: pide los datos y los reparte a cada sección. */
@Component({
  selector: 'app-home',
  imports: [
    AnimateOnScroll,
    HeroComponent,
    SheinStepsComponent,
    FeaturedProductsComponent,
    CategoriesComponent,
    FaqAccordionComponent,
    StoreLocationComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private readonly api = inject(ApiClient);
  protected readonly settings = inject(SettingsService);
  protected readonly whatsapp = inject(WhatsappService);
  protected readonly sheinEntry = inject(SheinEntryService);
  protected readonly question = STORE_QUESTION;

  // Los datos se piden aquí y no en cada sección: las secciones diferidas se hidratan
  // al hacer scroll, cuando la caché de transferencia del servidor ya caducó.
  protected readonly featured = createLoadable(() => this.api.getFeaturedProducts());
  protected readonly categories = createLoadable(() => this.api.getCategories());
  protected readonly faqs = createLoadable(() => this.api.getFaqs());
  /** Valores de Ajustes que se pueden usar dentro de las respuestas */
  protected readonly faqTokens = computed(() => ({
    anticipo: `${this.settings.depositPercentage()}%`,
    dias: this.settings.sheinDaysRange(),
  }));

  constructor() {
    const seo = inject(SeoService);
    effect(() => {
      seo.setPageSeo({
        title: 'HillyStore · Tienda de ropa en Baní y Pedidos Shein',
        description: `Tienda de ropa en Baní, República Dominicana. Realiza pedidos de Shein con solo ${this.settings.depositPercentage()}% de anticipo o compra en nuestro catálogo en stock.`,
        canonicalPath: '/',
      });
      seo.setStoreSchema();
    });
    this.followAnchors();
  }

  private followAnchors(): void {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    const fragment$ = inject(ActivatedRoute).fragment;
    let stop: (() => void) | undefined;

    destroyRef.onDestroy(() => stop?.());
    afterNextRender(() => {
      fragment$.pipe(takeUntilDestroyed(destroyRef)).subscribe((id) => {
        stop?.();
        if (id) stop = keepAligned(host, id);
      });
    });
  }
}
