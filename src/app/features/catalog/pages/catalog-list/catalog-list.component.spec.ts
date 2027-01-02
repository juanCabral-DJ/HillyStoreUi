import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { BehaviorSubject, NEVER, Subject, of, throwError } from 'rxjs';
import { apiError, listItem, pageOf, stubBrowserApis } from '../../../../../testing/fixtures';
import { ApiClient } from '../../../../core/api';
import { CatalogListComponent } from './catalog-list.component';

describe('CatalogListComponent', () => {
  const getProducts = vi.fn();
  const getFeaturedProducts = vi.fn();
  const category = (slug: string, audience: string | null, usesSizes = true) => ({
    id: slug.length,
    name: slug,
    slug,
    audience,
    usesSizes,
    sortOrder: 1,
    isActive: true,
  });
  let categories: unknown[];
  const params = new BehaviorSubject(convertToParamMap({}));

  function create() {
    const fixture = TestBed.createComponent(CatalogListComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    return { fixture, root, text: () => root.textContent ?? '' };
  }

  beforeEach(() => {
    stubBrowserApis();
    getProducts.mockReset().mockReturnValue(of(pageOf([listItem()])));
    getFeaturedProducts.mockReset().mockReturnValue(of([listItem({ name: 'Blusa' })]));
    categories = [];
    params.next(convertToParamMap({}));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        MessageService,
        { provide: ActivatedRoute, useValue: { queryParamMap: params } },
        {
          provide: ApiClient,
          useValue: {
            getProducts,
            getFeaturedProducts,
            getCategories: () => of(categories),
            getSettings: () => NEVER,
          },
        },
      ],
    });
  });
  afterEach(() => vi.useRealTimers());

  it('should show the products', () => {
    expect(create().text()).toContain('Vestido Midi');
  });
  it('should send the URL filters to the API', () => {
    params.next(convertToParamMap({ publico: 'Mujeres', talla: 'M', ofertas: '1', pagina: '2' }));
    create();
    expect(getProducts.mock.calls[0][0]).toMatchObject({
      audience: 'Mujeres',
      size: 'M',
      onOffer: true,
      page: 2,
    });
  });

  it('should ignore a slow answer from a previous filter', () => {
    const slow = new Subject();
    getProducts.mockReturnValueOnce(slow);
    const { fixture, text } = create();
    getProducts.mockReturnValueOnce(of(pageOf([listItem({ name: 'Camisa' })])));
    params.next(convertToParamMap({ publico: 'Hombres' }));
    slow.next(pageOf([listItem({ name: 'Vieja' })]));
    fixture.detectChanges();
    expect(text()).toContain('Camisa');
    expect(text()).not.toContain('Vieja');
  });
  it('should show an error, not "no results", and recover on retry', () => {
    getProducts.mockReturnValueOnce(throwError(() => apiError(500)));
    const { fixture, root, text } = create();
    expect(text()).toContain('No pudimos cargar el catálogo');
    expect(text()).not.toContain('No encontramos');
    root.querySelector<HTMLButtonElement>('hs-load-error button')!.click();
    fixture.detectChanges();
    expect(text()).toContain('Vestido Midi');
  });
  it('should suggest products only when nothing matches', () => {
    expect(create().text()).not.toContain('Blusa');
    expect(getFeaturedProducts).not.toHaveBeenCalled();

    getProducts.mockReturnValue(of(pageOf([])));
    params.next(convertToParamMap({ buscar: 'vestido rojo' }));
    const { fixture, text } = create();
    fixture.detectChanges();
    expect(text()).toContain('No encontramos “vestido rojo”');
    expect(text()).toContain('Blusa');
  });
  it('should keep the empty page useful when the suggestions fail', () => {
    getProducts.mockReturnValue(of(pageOf([])));
    getFeaturedProducts.mockReturnValue(throwError(() => apiError(500)));
    const { root } = create();
    expect(root.querySelector('hs-shein-link-box')).not.toBeNull();
    expect(root.querySelector('hs-product-section')).toBeNull();
  });
  it.each(['0', '-3', 'abc', '1.5'])('should use page 1 for pagina=%s', (pagina) => {
    params.next(convertToParamMap({ pagina, publico: 'Otro' }));
    create();
    expect(getProducts.mock.calls[0][0]).toMatchObject({ page: 1, audience: undefined });
  });
  it('should show the chosen size and remove it when pressed again', () => {
    params.next(convertToParamMap({ publico: 'Mujeres', talla: 'M' }));
    const { root } = create();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const size = root.querySelector<HTMLButtonElement>('.sizes [aria-pressed="true"]')!;
    expect(size.textContent?.trim()).toBe('M');
    size.click();
    expect(navigate.mock.calls[0][1]?.queryParams).toEqual({ talla: null, pagina: null });
  });
  it('should drop a category that the new audience does not have', () => {
    categories = [category('vestidos', 'Mujeres')];
    params.next(convertToParamMap({ publico: 'Mujeres', categoria: 'vestidos' }));
    const { root } = create();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const men = [...root.querySelectorAll('label')].find(
      (l) => l.textContent?.trim() === 'Hombres',
    );
    men!.querySelector('input')!.click();
    expect(navigate.mock.calls[0][1]?.queryParams).toMatchObject({
      publico: 'Hombres',
      categoria: null,
    });
  });
  it('should not offer sizes in a category without them', () => {
    categories = [category('colonias', null, false)];
    params.next(convertToParamMap({ categoria: 'colonias' }));
    const { root } = create();
    expect(root.querySelector('app-filter-panel .sizes')).toBeNull();
    expect(root.querySelector('h1')!.textContent).toBe('colonias');
  });
});
