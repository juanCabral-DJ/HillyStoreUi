import { Injectable, computed, inject } from '@angular/core';
import { Observable, switchMap, tap } from 'rxjs';
import { ApiClient } from '../../../../../core/api';
import { NotifyService } from '../../../../../core/notify';
import { AdminProductDto } from '../../../../../shared/contracts';
import { createLoadable } from '../../../../../shared/utils';
import { EditDialog } from '../../../data/edit-dialog';
import {
  EMPTY_PRODUCT_DRAFT,
  ProductDraft,
  newProductDraft,
  toProductDraft,
  toProductRequest,
  validateProduct,
} from './product-draft';
import { ProductListStore } from './product-list.store';
import { applyPhotoChanges, remainingPhotos } from './product-photos';

/** Crear o editar una prenda, con sus fotos. */
@Injectable()
export class ProductEditorStore {
  private readonly api = inject(ApiClient);
  private readonly notify = inject(NotifyService);
  private readonly products = inject(ProductListStore);

  private readonly categoriesLoad = createLoadable(() => this.api.getAdminCategories());
  readonly categories = computed(() => {
    const state = this.categoriesLoad.state();
    return state.status === 'ready' ? state.data : [];
  });
  readonly dialog = new EditDialog<AdminProductDto, ProductDraft>(EMPTY_PRODUCT_DRAFT);

  create(): void {
    if (this.categories().length === 0) {
      this.categoriesLoad.reload();
      this.notify.warn(
        'Falta una categoría',
        'Crea una categoría antes de agregar prendas. Si ya tienes, espera un momento y vuelve a intentarlo.',
      );
      return;
    }
    this.dialog.open(null, newProductDraft(this.categories()));
  }

  edit(product: AdminProductDto): void {
    this.dialog.open(product, toProductDraft(product));
  }

  save(): void {
    const draft = this.dialog.draft();
    const editing = this.dialog.editing();
    const removedIds: number[] = [];
    let saved: AdminProductDto | null = null;

    this.dialog.save(
      validateProduct(draft),
      () =>
        this.send(draft, editing).pipe(
          tap((product) => (saved = product)),
          switchMap((product) =>
            applyPhotoChanges(this.api, product.id, draft.photos, (id) => {
              removedIds.push(id);
              this.forgetRemoved(id);
            }),
          ),
        ),
      {
        saved: () => {
          this.notify.success(editing ? 'Prenda actualizada' : 'Prenda creada');
          this.products.list.reload();
        },
        failed: (reason) => {
          if (!saved) return `No se guardó la prenda. ${reason}`;
          // Los datos ya se guardaron: el siguiente intento edita, no crea otra prenda
          this.dialog.editing.set({
            ...saved,
            images: remainingPhotos(saved.images, { removedIds }),
          });
          this.products.list.reload();
          return `La prenda se guardó, pero fallaron las fotos. ${reason}`;
        },
      },
    );
  }

  private send(draft: ProductDraft, editing: AdminProductDto | null): Observable<AdminProductDto> {
    const request = toProductRequest(draft, this.categories());
    return editing ? this.api.updateProduct(editing.id, request) : this.api.createProduct(request);
  }

  /** Una foto ya borrada no se vuelve a pedir si hay que reintentar */
  private forgetRemoved(id: number): void {
    this.dialog.draft.update((draft) => ({
      ...draft,
      photos: { ...draft.photos, removedIds: draft.photos.removedIds.filter((i) => i !== id) },
    }));
  }
}
