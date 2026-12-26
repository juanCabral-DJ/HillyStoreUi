import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { finalize } from 'rxjs';
import { ApiClient, getApiErrorMessage } from '../../../../core/api';
import { NotifyService } from '../../../../core/notify';
import { SeoService } from '../../../../core/seo';
import { FaqDto, UpsertFaqRequest } from '../../../../shared/contracts';
import { ConfirmDialogComponent, LoadErrorComponent } from '../../../../shared/ui';
import { createLoadable } from '../../../../shared/utils';

@Component({
  selector: 'app-admin-faqs',
  standalone: true,
  imports: [FormsModule, ButtonModule, DialogModule, ConfirmDialogComponent, LoadErrorComponent],
  templateUrl: './admin-faqs.component.html',
  styleUrl: './admin-faqs.component.scss',
})
export class AdminFaqsComponent {
  private readonly api = inject(ApiClient);
  private readonly notify = inject(NotifyService);

  protected readonly list = createLoadable(() => this.api.getAdminFaqs());
  protected readonly faqs = computed(() => {
    const state = this.list.state();
    return state.status === 'ready' ? state.data : [];
  });

  // Formulario Crear / Editar
  readonly isModalOpen = signal(false);
  readonly saving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly editing = signal<FaqDto | null>(null);
  readonly formQuestion = signal('');
  readonly formAnswer = signal('');
  readonly formSortOrder = signal<number | null>(1);
  readonly formIsActive = signal(true);

  readonly toDelete = signal<FaqDto | null>(null);
  protected readonly deleting = signal(false);

  constructor() {
    inject(SeoService).setPageSeo({
      title: 'Preguntas Frecuentes · Panel Admin | HillyStore',
      noIndex: true,
    });
  }

  openModal(faq: FaqDto | null): void {
    this.editing.set(faq);
    this.formQuestion.set(faq?.question ?? '');
    this.formAnswer.set(faq?.answer ?? '');
    this.formSortOrder.set(faq?.sortOrder ?? this.faqs().length + 1);
    this.formIsActive.set(faq?.isActive ?? true);
    this.formError.set(null);
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    if (!this.saving()) this.isModalOpen.set(false);
  }

  saveFaq(): void {
    if (this.saving()) return; // doble clic
    const question = this.formQuestion().trim();
    const answer = this.formAnswer().trim();
    if (!question || !answer) {
      this.formError.set('Escribe la pregunta y la respuesta.');
      return;
    }

    const editing = this.editing();
    const payload: UpsertFaqRequest = {
      question,
      answer,
      sortOrder: this.formSortOrder() ?? 0,
      isActive: this.formIsActive(),
    };

    this.formError.set(null);
    this.saving.set(true);
    const save$ = editing ? this.api.updateFaq(editing.id, payload) : this.api.createFaq(payload);
    save$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.isModalOpen.set(false);
        this.notify.success(editing ? 'Pregunta actualizada' : 'Pregunta creada');
        this.list.reload();
      },
      error: (error: unknown) =>
        this.formError.set(
          `No se guardó la pregunta. ${getApiErrorMessage(error, 'Revisa tu conexión e inténtalo de nuevo.')}`,
        ),
    });
  }

  deleteFaq(): void {
    const target = this.toDelete();
    if (!target || this.deleting()) return;
    this.deleting.set(true);
    this.api
      .deleteFaq(target.id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.toDelete.set(null);
          this.notify.success('Pregunta eliminada');
          this.list.reload();
        },
        error: (error: unknown) => this.notify.error(error, 'No se eliminó la pregunta'),
      });
  }
}
