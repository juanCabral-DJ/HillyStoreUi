import { RESPONSE_INIT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { NEVER, of, throwError } from 'rxjs';
import { apiError, detail, stubBrowserApis } from '../../../../../testing/fixtures';
import { ApiClient } from '../../../../core/api';
import { WhatsappService } from '../../../../core/whatsapp';
import { ProductDetailStore } from './data/product-detail.store';
import { ProductDetailComponent } from './product-detail.component';

describe('ProductDetailComponent', () => {
  const getProductBySlug = vi.fn();
  const openStockOrder = vi.fn();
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
            getFeaturedProducts: () => of([]),
            getSettings: () => NEVER,
          },
        },
        { provide: WhatsappService, useValue: { openStockOrder, openGeneralInquiry: vi.fn() } },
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
    expect(text()).toContain('Prenda agotada');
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
});
