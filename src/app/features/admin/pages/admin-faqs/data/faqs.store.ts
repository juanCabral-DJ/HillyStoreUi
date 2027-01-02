import { Injectable, computed, inject } from '@angular/core';
import { ApiClient } from '../../../../../core/api';
import { NotifyService } from '../../../../../core/notify';
import { FaqDto } from '../../../../../shared/contracts';
import { createLoadable } from '../../../../../shared/utils';
import { DeleteRequest } from '../../../data/delete-request';
import { EditDialog } from '../../../data/edit-dialog';
import { FaqDraft, toFaqDraft, toFaqRequest, validateFaq } from './faq-draft';

/** Estado de la página de preguntas frecuentes: lista, formulario y borrado. */
@Injectable()
export class FaqsStore {
  private readonly api = inject(ApiClient);
  private readonly notify = inject(NotifyService);

  readonly list = createLoadable(() => this.api.getAdminFaqs());
  readonly faqs = computed(() => {
    const state = this.list.state();
    return state.status === 'ready' ? state.data : [];
  });
  readonly dialog = new EditDialog<FaqDto, FaqDraft>(toFaqDraft(null, 1));
  readonly removal = new DeleteRequest<FaqDto>();

  open(faq: FaqDto | null): void {
    this.dialog.open(faq, toFaqDraft(faq, this.faqs().length + 1));
  }

  save(): void {
    const draft = this.dialog.draft();
    const editing = this.dialog.editing();
    const request = toFaqRequest(draft);

    this.dialog.save(
      validateFaq(draft),
      () => (editing ? this.api.updateFaq(editing.id, request) : this.api.createFaq(request)),
      {
        saved: () => {
          this.notify.success(editing ? 'Pregunta actualizada' : 'Pregunta creada');
          this.list.reload();
        },
        failed: (reason) => `No se guardó la pregunta. ${reason}`,
      },
    );
  }

  delete(): void {
    this.removal.confirm((faq) => this.api.deleteFaq(faq.id), {
      deleted: () => {
        this.notify.success('Pregunta eliminada');
        this.list.reload();
      },
      failed: (error) => this.notify.error(error, 'No se eliminó la pregunta'),
    });
  }
}
