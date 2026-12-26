import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { BehaviorSubject, NEVER, Subject, of, throwError } from 'rxjs';
import { apiError, listItem, pageOf, stubBrowserApis } from '../../../../../testing/fixtures';
import { ApiClient } from '../../../../core/api';
import { CatalogListComponent } from './catalog-list.component';

describe('CatalogListComponent', () => {
  const getProducts = vi.fn();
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
    params.next(convertToParamMap({}));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        MessageService,
        { provide: ActivatedRoute, useValue: { queryParamMap: params } },
        {
          provide: ApiClient,
          useValue: { getProducts, getCategories: () => of([]), getSettings: () => NEVER },
        },
      ],
    });
  });
  afterEach(() => vi.useRealTimers());

  it('should show the products', () => {
    expect(create().text()).toContain('Vestido Midi');
  });
  it('should send the URL filters to the API', () => {
    params.next(convertToParamMap({ publico: 'Mujeres', talla: 'M', pagina: '2' }));
    create();
    expect(getProducts.mock.calls[0][0]).toMatchObject({ audience: 'Mujeres', size: 'M', page: 2 });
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
    expect(text()).not.toContain('No encontramos prendas');
    root.querySelector<HTMLButtonElement>('hs-load-error button')!.click();
    fixture.detectChanges();
    expect(text()).toContain('Vestido Midi');
  });
  it('should show the empty state when nothing matches', () => {
    getProducts.mockReturnValue(of(pageOf([])));
    expect(create().text()).toContain('No encontramos prendas');
  });
  it.each(['0', '-3', 'abc', '1.5'])('should use page 1 for pagina=%s', (pagina) => {
    params.next(convertToParamMap({ pagina, publico: 'Otro' }));
    create();
    expect(getProducts.mock.calls[0][0]).toMatchObject({ page: 1, audience: undefined });
  });
  it('should search once after typing stops', () => {
    vi.useFakeTimers();
    const { root } = create();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const input = root.querySelector<HTMLInputElement>('input[type=search]')!;
    for (const value of ['v', 've', 'ves']) {
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    vi.advanceTimersByTime(1000);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate.mock.calls[0][1]?.queryParams).toMatchObject({ buscar: 'ves' });
  });
  it('should show the chosen filters and change them from the selects', () => {
    params.next(convertToParamMap({ publico: 'Mujeres', talla: 'M' }));
    const { root } = create();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const select = root.querySelector<HTMLSelectElement>('select[aria-label="Talla"]')!;
    expect(select.value).toBe('M');
    select.value = '';
    select.dispatchEvent(new Event('change'));
    expect(navigate.mock.calls[0][1]?.queryParams).toEqual({ talla: null, pagina: null });
  });
  it('should not offer sizes in a category without them', () => {
    const colonias = { id: 9, name: 'Colonias', slug: 'colonias', sortOrder: 1, isActive: true };
    TestBed.overrideProvider(ApiClient, {
      useValue: {
        getProducts,
        getCategories: () => of([{ ...colonias, usesSizes: false }]),
        getSettings: () => NEVER,
      },
    });
    params.next(convertToParamMap({ categoria: 'colonias' }));
    const { root } = create();
    expect(root.querySelector('select[aria-label="Talla"]')).toBeNull();
    expect(root.querySelector('.hs-select--active')!.textContent).toContain('Colonias');
  });
});
