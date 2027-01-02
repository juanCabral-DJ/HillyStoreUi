import { Component, inject } from '@angular/core';
import { SeoService } from '../../../../core/seo';
import { LoadErrorComponent } from '../../../../shared/ui';
import { FormErrorComponent, LoadingMessageComponent, PageHeaderComponent } from '../../ui';
import { SettingsStore } from './data/settings.store';
import { SettingsFormComponent } from './ui/settings-form.component';

/** Página de ajustes: conecta el store con el formulario. */
@Component({
  selector: 'app-admin-settings',
  imports: [
    FormErrorComponent,
    LoadErrorComponent,
    LoadingMessageComponent,
    PageHeaderComponent,
    SettingsFormComponent,
  ],
  providers: [SettingsStore],
  templateUrl: './admin-settings.component.html',
  styleUrl: './admin-settings.component.scss',
})
export class AdminSettingsComponent {
  protected readonly store = inject(SettingsStore);

  constructor() {
    inject(SeoService).setPageSeo({
      title: 'Ajustes de la Tienda · Panel Admin | HillyStore',
      noIndex: true,
    });
  }
}
