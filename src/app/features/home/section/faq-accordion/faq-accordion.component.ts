import { Component, computed, inject, input, output } from '@angular/core';
import { AnimateOnScroll } from 'primeng/animateonscroll';
import { Skeleton } from 'primeng/skeleton';
import { SettingsService } from '../../../../core/settings';
import { WhatsappService } from '../../../../core/whatsapp';
import { FaqDto } from '../../../../shared/contracts';
import { LoadErrorComponent } from '../../../../shared/ui';
import { LoadState, fillStoreTokens } from '../../../../shared/utils';

@Component({
  selector: 'app-faq-accordion',
  standalone: true,
  imports: [AnimateOnScroll, Skeleton, LoadErrorComponent],
  templateUrl: './faq-accordion.component.html',
  styleUrl: './faq-accordion.component.scss',
})
export class FaqAccordionComponent {
  private readonly whatsapp = inject(WhatsappService);

  private readonly settings = inject(SettingsService);

  readonly state = input.required<LoadState<FaqDto[]>>();
  readonly retry = output<void>();

  protected readonly faqs = computed(() => {
    const state = this.state();
    if (state.status !== 'ready') return [];
    const tokens = {
      anticipo: `${this.settings.depositPercentage()}%`,
      dias: this.settings.sheinDaysRange(),
    };
    return state.data
      .filter((faq) => faq.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((faq) => ({ ...faq, answer: fillStoreTokens(faq.answer, tokens) }));
  });

  onAskCustomQuestion(): void {
    this.whatsapp.openGeneralInquiry(
      '¡Hola HillyStore! Tengo una pregunta sobre sus prendas y pedidos que me gustaría consultar.',
    );
  }
}
