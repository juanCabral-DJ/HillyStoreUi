import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ResponseStatusService, SeoService } from '../../core';
import { EmptyStateComponent } from '../../shared/ui';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, EmptyStateComponent],
  template: `
    <hs-empty-state icon="pi pi-map" heading="Esta página no existe">
      El enlace puede estar mal escrito o la página ya no está disponible.
      <a actions routerLink="/catalogo" class="hs-pill-btn">Ver el catálogo</a>
      <a actions routerLink="/" class="hs-pill-btn hs-pill-btn--ghost">Ir al inicio</a>
    </hs-empty-state>
  `,
})
export class NotFoundComponent {
  constructor() {
    inject(ResponseStatusService).set(404);
    inject(SeoService).setPageSeo({ title: 'Página no encontrada | HillyStore', noIndex: true });
  }
}
