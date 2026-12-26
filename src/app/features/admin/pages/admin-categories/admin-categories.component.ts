import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { finalize, of, switchMap } from 'rxjs';
import { ApiClient, getApiErrorMessage } from '../../../../core/api';
import { NotifyService } from '../../../../core/notify';
import { SeoService } from '../../../../core/seo';
import { Audience, CategoryDto, UpsertCategoryRequest } from '../../../../shared/contracts';
import {
  ConfirmDialogComponent,
  ImgFallbackDirective,
  LoadErrorComponent,
} from '../../../../shared/ui';
import { createLoadable } from '../../../../shared/utils';
import { ImagePickerComponent } from '../../ui/image-picker.component';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [
    FormsModule,
    ButtonModule,
    DialogModule,
    ConfirmDialogComponent,
    ImagePickerComponent,
    ImgFallbackDirective,
    LoadErrorComponent,
  ],
  templateUrl: './admin-categories.component.html',
  styleUrl: './admin-categories.component.scss',
})
export class AdminCategoriesComponent {
  private readonly api = inject(ApiClient);
  private readonly notify = inject(NotifyService);

  protected readonly list = createLoadable(() => this.api.getAdminCategories());
  protected readonly categories = computed(() => {
    const state = this.list.state();
    return state.status === 'ready' ? state.data : [];
  });

  // Formulario Crear / Editar
  readonly isModalOpen = signal(false);
  readonly saving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly editing = signal<CategoryDto | null>(null);
  readonly formName = signal('');
  readonly formAudience = signal<Audience | null>(null);
  readonly formUsesSizes = signal(true);
  readonly formSortOrder = signal<number | null>(1);
  readonly formIsActive = signal(true);
  readonly formFile = signal<File | null>(null);
  readonly formImageRemoved = signal(false);

  readonly toDelete = signal<CategoryDto | null>(null);
  protected readonly deleting = signal(false);

  constructor() {
    inject(SeoService).setPageSeo({
      title: 'Gestión de Categorías · Panel Admin | HillyStore',
      noIndex: true,
    });
  }

  openModal(category: CategoryDto | null): void {
    this.editing.set(category);
    this.formName.set(category?.name ?? '');
    this.formAudience.set(category?.audience ?? null);
    this.formUsesSizes.set(category?.usesSizes ?? true);
    this.formSortOrder.set(category?.sortOrder ?? this.categories().length + 1);
    this.formIsActive.set(category?.isActive ?? true);
    this.formFile.set(null);
    this.formImageRemoved.set(false);
    this.formError.set(null);
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    if (!this.saving()) this.isModalOpen.set(false);
  }

  saveCategory(): void {
    if (this.saving()) return; // doble clic
    const name = this.formName().trim();
    if (!name) {
      this.formError.set('Escribe el nombre de la categoría.');
      return;
    }

    const editing = this.editing();
    const file = this.formFile();
    const payload: UpsertCategoryRequest = {
      name,
      // Sin slug el servidor lo recalcula con el nombre y rompería los enlaces ya compartidos
      ...(editing ? { slug: editing.slug } : {}),
      audience: this.formAudience(),
      usesSizes: this.formUsesSizes(),
      sortOrder: this.formSortOrder() ?? 0,
      isActive: this.formIsActive(),
      // Vacío quita la foto; si se omite, el servidor conserva la que tiene
      ...(this.formImageRemoved() && !file ? { imageUrl: '' } : {}),
    };

    this.formError.set(null);
    this.saving.set(true);
    const save$ = editing
      ? this.api.updateCategory(editing.id, payload)
      : this.api.createCategory(payload);

    let saved: CategoryDto | null = null;
    save$
      .pipe(
        switchMap((category) => {
          saved = category;
          return file ? this.api.uploadCategoryImage(category.id, file) : of(null);
        }),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: () => {
          this.isModalOpen.set(false);
          this.notify.success(editing ? 'Categoría actualizada' : 'Categoría creada');
          this.list.reload();
        },
        error: (error: unknown) => {
          const reason = getApiErrorMessage(error, 'Revisa tu conexión e inténtalo de nuevo.');
          if (saved) {
            // Los datos ya se guardaron: el siguiente intento edita, no crea otra categoría
            this.editing.set(saved);
            this.formError.set(`La categoría se guardó, pero falló la foto. ${reason}`);
            this.list.reload();
          } else {
            this.formError.set(`No se guardó la categoría. ${reason}`);
          }
        },
      });
  }

  deleteCategory(): void {
    const target = this.toDelete();
    if (!target || this.deleting()) return;
    this.deleting.set(true);
    this.api
      .deleteCategory(target.id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.toDelete.set(null);
          this.notify.success('Categoría eliminada');
          this.list.reload();
        },
        error: (error: unknown) => this.notify.error(error, 'No se eliminó la categoría'),
      });
  }
}
