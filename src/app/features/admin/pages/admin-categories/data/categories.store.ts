import { Injectable, computed, inject } from '@angular/core';
import { Observable, map, of, switchMap, tap } from 'rxjs';
import { ApiClient } from '../../../../../core/api';
import { NotifyService } from '../../../../../core/notify';
import { CategoryDto } from '../../../../../shared/contracts';
import { createLoadable } from '../../../../../shared/utils';
import { DeleteRequest } from '../../../data/delete-request';
import { EditDialog } from '../../../data/edit-dialog';
import {
  CategoryDraft,
  toCategoryDraft,
  toCategoryRequest,
  validateCategory,
} from './category-draft';

/** Estado de la página de categorías: lista, formulario y borrado. */
@Injectable()
export class CategoriesStore {
  private readonly api = inject(ApiClient);
  private readonly notify = inject(NotifyService);

  readonly list = createLoadable(() => this.api.getAdminCategories());
  readonly categories = computed(() => {
    const state = this.list.state();
    return state.status === 'ready' ? state.data : [];
  });
  readonly dialog = new EditDialog<CategoryDto, CategoryDraft>(toCategoryDraft(null, 1));
  readonly removal = new DeleteRequest<CategoryDto>();

  open(category: CategoryDto | null): void {
    this.dialog.open(category, toCategoryDraft(category, this.categories().length + 1));
  }

  save(): void {
    const draft = this.dialog.draft();
    const editing = this.dialog.editing();
    let saved: CategoryDto | null = null;

    this.dialog.save(
      validateCategory(draft),
      () =>
        this.send(draft, editing).pipe(
          tap((category) => (saved = category)),
          switchMap((category) => this.uploadPhoto(category.id, draft.file)),
        ),
      {
        saved: () => {
          this.notify.success(editing ? 'Categoría actualizada' : 'Categoría creada');
          this.list.reload();
        },
        failed: (reason) => {
          if (!saved) return `No se guardó la categoría. ${reason}`;
          // Los datos ya se guardaron: el siguiente intento edita, no crea otra categoría
          this.dialog.editing.set(saved);
          this.list.reload();
          return `La categoría se guardó, pero falló la foto. ${reason}`;
        },
      },
    );
  }

  delete(): void {
    this.removal.confirm((category) => this.api.deleteCategory(category.id), {
      deleted: () => {
        this.notify.success('Categoría eliminada');
        this.list.reload();
      },
      failed: (error) => this.notify.error(error, 'No se eliminó la categoría'),
    });
  }

  private send(draft: CategoryDraft, editing: CategoryDto | null): Observable<CategoryDto> {
    const request = toCategoryRequest(draft, editing);
    return editing
      ? this.api.updateCategory(editing.id, request)
      : this.api.createCategory(request);
  }

  private uploadPhoto(id: number, file: File | null): Observable<void> {
    return file ? this.api.uploadCategoryImage(id, file).pipe(map(() => undefined)) : of(undefined);
  }
}
