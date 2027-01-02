import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AnimateOnScroll } from 'primeng/animateonscroll';
import { Skeleton } from 'primeng/skeleton';
import { FaqDto } from '../../../../shared/contracts';
import { LoadErrorComponent } from '../../../../shared/ui';
import { LoadState, fillStoreTokens } from '../../../../shared/utils';

/** Preguntas frecuentes del inicio. */
@Component({
  selector: 'app-faq-accordion',
  imports: [AnimateOnScroll, Skeleton, LoadErrorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './faq-accordion.component.html',
  styleUrl: './faq-accordion.component.scss',
})
export class FaqAccordionComponent {
  readonly state = input.required<LoadState<FaqDto[]>>();
  /** Valores para los comodines {anticipo} y {dias} de las respuestas */
  readonly tokens = input.required<{ anticipo: string; dias: string }>();
  readonly retry = output<void>();
  readonly questionAsked = output<void>();

  protected readonly faqs = computed(() => {
    const state = this.state();
    if (state.status !== 'ready') return [];
    const tokens = this.tokens();
    return state.data
      .filter((faq) => faq.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((faq) => ({ ...faq, answer: fillStoreTokens(faq.answer, tokens) }));
  });
}
