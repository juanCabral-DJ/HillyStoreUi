import { Component, ElementRef, OnInit, computed, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterOutlet, isActive } from '@angular/router';
import { map } from 'rxjs';
import { ApiClient, SettingsService, ThemeService, WhatsappService } from '../../core';
import { createLoadable } from '../../shared/utils';
import { PublicFooterComponent } from './ui/public-footer/public-footer.component';
import { PublicHeaderComponent } from './ui/public-header/public-header.component';
import { WhatsappFabComponent } from './ui/whatsapp-fab/whatsapp-fab.component';

/** Marco de la tienda: conecta ajustes, tema y WhatsApp con la cabecera y el pie. */
@Component({
  selector: 'app-public-shell',
  imports: [RouterOutlet, PublicHeaderComponent, PublicFooterComponent, WhatsappFabComponent],
  templateUrl: './public-shell.component.html',
  styleUrl: './public-shell.component.scss',
})
export class PublicShellComponent implements OnInit {
  protected readonly settings = inject(SettingsService);
  protected readonly theme = inject(ThemeService);
  protected readonly whatsapp = inject(WhatsappService);
  private readonly api = inject(ApiClient);
  private readonly router = inject(Router);

  private readonly categoriesRequest = createLoadable(() => this.api.getCategories());
  /** Para el menú. Si fallan, el menú sigue sirviendo con "Ver todo" */
  protected readonly categories = computed(() => {
    const state = this.categoriesRequest.state();
    return state.status === 'ready' ? state.data : [];
  });
  /** Los parámetros de la URL son los mismos para todas las rutas */
  protected readonly searchText = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map((params) => params.get('buscar')?.trim() ?? '')),
    { initialValue: '' },
  );
  private readonly inCatalog = isActive('/catalogo', this.router, {
    paths: 'exact',
    queryParams: 'ignored',
    fragment: 'ignored',
    matrixParams: 'ignored',
  });
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  ngOnInit(): void {
    this.settings.load().subscribe();
  }

  protected search(text: string): void {
    void this.router.navigate(['/catalogo'], {
      queryParams: { buscar: text || null, pagina: null },
      // Dentro del catálogo se busca sin perder los filtros elegidos
      queryParamsHandling: this.inCatalog() ? 'merge' : 'replace',
    });
  }

  /** Con <base href="/"> un ancla normal navegaría al inicio */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.content().nativeElement.focus();
  }
}
