import { Component, inject } from '@angular/core';
import { SeoService } from '../../../../core/seo';
import { ConfirmDialogComponent, LoadErrorComponent } from '../../../../shared/ui';
import { FormDialogComponent, LoadingMessageComponent, PageHeaderComponent } from '../../ui';
import { CategoriesStore } from './data/categories.store';
import { CategoryFormComponent } from './ui/category-form.component';
import { CategoryTableComponent } from './ui/category-table.component';

/** Página de categorías: conecta el store con las piezas visuales. */
@Component({
  selector: 'app-admin-categories',
  imports: [
    CategoryFormComponent,
    CategoryTableComponent,
    ConfirmDialogComponent,
    FormDialogComponent,
    LoadErrorComponent,
    LoadingMessageComponent,
    PageHeaderComponent,
  ],
  providers: [CategoriesStore],
  templateUrl: './admin-categories.component.html',
  styleUrl: './admin-categories.component.scss',
})
export class AdminCategoriesComponent {
  protected readonly store = inject(CategoriesStore);
  protected readonly dialog = this.store.dialog;

  constructor() {
    inject(SeoService).setPageSeo({
      title: 'Gestión de Categorías · Panel Admin | HillyStore',
      noIndex: true,
    });
  }
}
