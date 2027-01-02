import { FaqDto, UpsertFaqRequest } from '../../../../../shared/contracts';

/** Lo que se escribe en el formulario de una pregunta frecuente. */
export interface FaqDraft {
  question: string;
  answer: string;
  sortOrder: number | null;
  isActive: boolean;
}

/** Borrador de una pregunta existente, o de una nueva en la posición `nextOrder` */
export function toFaqDraft(faq: FaqDto | null, nextOrder: number): FaqDraft {
  return {
    question: faq?.question ?? '',
    answer: faq?.answer ?? '',
    sortOrder: faq?.sortOrder ?? nextOrder,
    isActive: faq?.isActive ?? true,
  };
}

/** Primer problema del borrador, o null si se puede guardar */
export function validateFaq(draft: FaqDraft): string | null {
  return draft.question.trim() && draft.answer.trim()
    ? null
    : 'Escribe la pregunta y la respuesta.';
}

export function toFaqRequest(draft: FaqDraft): UpsertFaqRequest {
  return {
    question: draft.question.trim(),
    answer: draft.answer.trim(),
    sortOrder: draft.sortOrder ?? 0,
    isActive: draft.isActive,
  };
}
