import { Component, inject } from '@angular/core';
import { SeoService } from '../../../../core/seo';
import { ConfirmDialogComponent, LoadErrorComponent } from '../../../../shared/ui';
import {
  FormDialogComponent,
  LoadingMessageComponent,
  PageHeaderComponent,
  PagerComponent,
} from '../../ui';
import { ProductEditorStore } from './data/product-editor.store';
import { ProductListStore } from './data/product-list.store';
import { ProductFiltersComponent } from './ui/product-filters.component';
import { ProductFormComponent } from './ui/product-form.component';
import { ProductTableComponent } from './ui/product-table.component';

/** Página de prendas: conecta el inventario y el editor con las piezas visuales. */
@Component({
  selector: 'app-admin-products',
  imports: [
    ConfirmDialogComponent,
    FormDialogComponent,
    LoadErrorComponent,
    LoadingMessageComponent,
    PageHeaderComponent,
    PagerComponent,
    ProductFiltersComponent,
    ProductFormComponent,
    ProductTableComponent,
  ],
  providers: [ProductListStore, ProductEditorStore],
  templateUrl: './admin-products.component.html',
  styleUrl: './admin-products.component.scss',
})
export class AdminProductsComponent {
  protected readonly products = inject(ProductListStore);
  protected readonly editor = inject(ProductEditorStore);
  protected readonly dialog = this.editor.dialog;

  constructor() {
    inject(SeoService).setPageSeo({
      title: 'Gestión de Prendas · Panel Admin | HillyStore',
      noIndex: true,
    });
  }
}
