import { Component, inject } from '@angular/core';
import { SeoService } from '../../../../core/seo';
import { ConfirmDialogComponent, LoadErrorComponent } from '../../../../shared/ui';
import { FormDialogComponent, LoadingMessageComponent, PageHeaderComponent } from '../../ui';
import { FaqsStore } from './data/faqs.store';
import { FaqFormComponent } from './ui/faq-form.component';
import { FaqListComponent } from './ui/faq-list.component';

/** Página de preguntas frecuentes: conecta el store con las piezas visuales. */
@Component({
  selector: 'app-admin-faqs',
  imports: [
    ConfirmDialogComponent,
    FaqFormComponent,
    FaqListComponent,
    FormDialogComponent,
    LoadErrorComponent,
    LoadingMessageComponent,
    PageHeaderComponent,
  ],
  providers: [FaqsStore],
  templateUrl: './admin-faqs.component.html',
  styleUrl: './admin-faqs.component.scss',
})
export class AdminFaqsComponent {
  protected readonly store = inject(FaqsStore);
  protected readonly dialog = this.store.dialog;

  constructor() {
    inject(SeoService).setPageSeo({
      title: 'Preguntas Frecuentes · Panel Admin | HillyStore',
      noIndex: true,
    });
  }
}
