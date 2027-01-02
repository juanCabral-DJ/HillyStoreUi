import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Observable, of, throwError } from 'rxjs';
import { apiError, stubBrowserApis } from '../../../testing/fixtures';
import { ApiClient } from '../../core/api';
import { PublicShellComponent } from './public-shell.component';

@Component({ template: '' })
class EmptyPage {}

/** La cabecera recibe las categorías de la API y su buscador lleva al catálogo. */
describe('PublicShellComponent', () => {
  const category = (id: number, name: string, audience: string | null) => ({
    id,
    name,
    slug: name.toLowerCase(),
    audience,
    usesSizes: true,
    sortOrder: id,
    isActive: true,
  });

  async function create(categories$: Observable<unknown>) {
    stubBrowserApis();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: EmptyPage }]),
        MessageService,
        {
          provide: ApiClient,
          useValue: {
            getSettings: () => throwError(() => apiError(500)),
            getCategories: () => categories$,
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(PublicShellComponent);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const openMenu = async () => {
      root.querySelector<HTMLButtonElement>('[aria-label="Abrir menú"]')!.click();
      await fixture.whenStable();
      return [...document.querySelectorAll('.hs-menu details')].map((group) =>
        [...group.querySelectorAll('li')].map((li) => li.textContent?.trim()),
      );
    };
    const search = async (text: string) => {
      const field = root.querySelector<HTMLInputElement>('.hs-header input')!;
      field.value = text;
      field.form!.dispatchEvent(new Event('submit', { cancelable: true }));
      await fixture.whenStable();
    };
    return { fixture, root, openMenu, search, router: TestBed.inject(Router) };
  }

  it('should list in the menu the categories of each audience', async () => {
    const { openMenu } = await create(
      of([
        category(1, 'Vestidos', 'Mujeres'),
        category(2, 'Camisas', 'Hombres'),
        category(3, 'Jeans', null),
      ]),
    );
    expect(await openMenu()).toEqual([
      ['Vestidos', 'Jeans', 'Ver todo'],
      ['Camisas', 'Jeans', 'Ver todo'],
    ]);
  });
  it('should search from any page and keep the filters inside the catalog', async () => {
    const { root, search, router, fixture } = await create(of([]));
    await search(' lino ');
    expect(router.url).toBe('/catalogo?buscar=lino');
    await router.navigateByUrl('/catalogo?publico=Hombres&buscar=lino&pagina=3');
    await fixture.whenStable();
    expect(root.querySelector<HTMLInputElement>('.hs-header input')!.value).toBe('lino');
    await search('polo');
    expect(router.url).toBe('/catalogo?publico=Hombres&buscar=polo');
  });

  it('should keep the menu useful when the categories fail', async () => {
    const { openMenu } = await create(throwError(() => apiError(500)));
    expect(await openMenu()).toEqual([['Ver todo'], ['Ver todo']]);
  });
  it('should not search with an empty text', async () => {
    const { search, router } = await create(of([]));
    await search('   ');
    expect(router.url).toBe('/');
  });
  it('should remove the search with an empty text', async () => {
    const { search, router, fixture } = await create(of([]));
    await router.navigateByUrl('/catalogo?talla=M&buscar=lino');
    await fixture.whenStable();
    await search('');
    expect(router.url).toBe('/catalogo?talla=M');
  });
});
