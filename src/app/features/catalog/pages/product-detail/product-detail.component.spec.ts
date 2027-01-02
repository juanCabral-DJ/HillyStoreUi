import { RESPONSE_INIT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { NEVER, of, throwError } from 'rxjs';
import {
  apiError,
  detail,
  listItem,
  pageOf,
  stubBrowserApis,
} from '../../../../../testing/fixtures';
import { ApiClient } from '../../../../core/api';
import { WhatsappService } from '../../../../core/whatsapp';
import { ProductDetailStore } from './data/product-detail.store';
import { ProductDetailComponent } from './product-detail.component';

describe('ProductDetailComponent', () => {
  const getProductBySlug = vi.fn();
  const openStockOrder = vi.fn();
  const openGeneralInquiry = vi.fn();
  const getProducts = vi.fn();
  let response: ResponseInit;

  function create() {
    const fixture = TestBed.createComponent(ProductDetailComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const bar = () => {
      fixture.detectChanges();
      return root.querySelector('.hs-buy-bar')!;
    };
    return {
      root,
      fixture,
      store: fixture.debugElement.injector.get(ProductDetailStore),
      bar: () => bar().textContent,
      order: () => bar().querySelector('button')!.click(),
      text: () => root.textContent ?? '',
    };
  }

  beforeEach(() => {
    stubBrowserApis();
    response = { status: 200 };
    openStockOrder.mockReset();
    openGeneralInquiry.mockReset();
    getProducts.mockReset().mockReturnValue(of(pageOf([])));
    getProductBySlug.mockReset().mockReturnValue(of(detail()));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        MessageService,
        { provide: RESPONSE_INIT, useValue: response },
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ slug: 'vestido-midi' })) },
        },
        {
          provide: ApiClient,
          useValue: {
            getProductBySlug,
            getProducts,
            getFeaturedProducts: () => of([listItem({ slug: 'bolso', name: 'Bolso' })]),
            getSettings: () => NEVER,
          },
        },
        { provide: WhatsappService, useValue: { openStockOrder, openGeneralInquiry } },
      ],
    });
  });

  it('should order the chosen size', () => {
    const { store, order } = create();
    store.selectSize('M');
    order();
    expect(openStockOrder.mock.calls[0][0]).toMatchObject({ selectedSize: 'M', price: 1500 });
  });
  it('should preselect the size when only one is in stock', () => {
    getProductBySlug.mockReturnValue(
      of(
        detail({
          sizes: [
            { id: 1, label: 'S', inStock: false },
            { id: 2, label: 'M', inStock: true },
          ],
        }),
      ),
    );
    expect(create().store.selectedSize()).toBe('M');
  });

  it('should ask for the size instead of choosing one for the customer', () => {
    const { store, order } = create();
    order();
    expect(openStockOrder).not.toHaveBeenCalled();
    expect(store.sizeMissing()).toBe(true);
  });
  it('should not allow ordering a sold-out product', () => {
    getProductBySlug.mockReturnValue(of(detail({ isAvailable: false })));
    const { store, order, text } = create();
    store.selectSize('M');
    order();
    expect(openStockOrder).not.toHaveBeenCalled();
    expect(text()).toContain('Se agotó en todas las tallas');
    expect(text()).not.toContain('Pedir por WhatsApp');
  });
  it('should treat a product without any size in stock as sold out', () => {
    getProductBySlug.mockReturnValue(
      of(detail({ sizes: [{ id: 1, label: 'S', inStock: false }] })),
    );
    expect(create().store.canOrder()).toBe(false);
  });
  it('should answer 404 when the product does not exist', () => {
    getProductBySlug.mockReturnValue(throwError(() => apiError(404)));
    expect(create().text()).toContain('Prenda no encontrada');
    expect(response.status).toBe(404);
  });
  it('should answer 503 and offer a retry when the backend fails', () => {
    getProductBySlug.mockReturnValue(throwError(() => apiError(500)));
    const { text } = create();
    expect(text()).toContain('Reintentar');
    expect(text()).not.toContain('no encontrada');
    expect(response.status).toBe(503);
  });
  it('should ask for the size in the fixed bar before offering WhatsApp', () => {
    const { store, bar } = create();
    expect(bar()).toContain('Elegir talla');
    store.selectSize('M');
    expect(bar()).toContain('Pedir por WhatsApp');
    expect(bar()).toContain('Talla M');
  });
  it('should ask only for the sizes that are sold out', () => {
    const sizes = ['S', 'L', 'XL'].map((label, id) => ({ id, label, inStock: label === 'S' }));
    getProductBySlug.mockReturnValue(of(detail({ sizes })));
    const { root, text } = create();
    expect(text()).toContain('Las tallas L y XL están agotadas');
    root.querySelector<HTMLButtonElement>('app-size-picker .link')!.click();
    expect(openGeneralInquiry.mock.calls[0][0]).toContain('en talla L o XL');
  });
  it('should not announce the offer of a sold-out product', () => {
    const offer = { price: 1200, originalPrice: 1500, offerEndsOn: '2027-01-06' };
    getProductBySlug.mockReturnValueOnce(of(detail(offer)));
    expect(create().text()).toContain('Oferta hasta el 6 de enero');
    getProductBySlug.mockReturnValueOnce(of(detail({ ...offer, isAvailable: false })));
    expect(create().text()).not.toContain('Oferta');
  });
  it('should not call similar what is only featured', () => {
    // La propia prenda vuelve en la lista de su categoría: no cuenta
    getProducts.mockReturnValue(of(pageOf([listItem()])));
    const { fixture, root } = create();
    fixture.detectChanges();
    const section = root.querySelector('hs-product-section')!.textContent;
    expect(section).toContain('Disponible hoy en la tienda');
    expect(section).toContain('Bolso');
  });
  it('should keep the page when the related products fail', () => {
    getProducts.mockReturnValue(throwError(() => apiError(500)));
    const { root, text } = create();
    expect(text()).toContain('Vestido Midi');
    expect(root.querySelector('hs-product-section')).toBeNull();
  });
});
