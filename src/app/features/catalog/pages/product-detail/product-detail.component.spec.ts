import { RESPONSE_INIT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { NEVER, of, throwError } from 'rxjs';
import { apiError, detail, stubBrowserApis } from '../../../../../testing/fixtures';
import { ApiClient } from '../../../../core/api';
import { WhatsappService } from '../../../../core/whatsapp';
import { ProductDetailComponent } from './product-detail.component';

describe('ProductDetailComponent', () => {
  const getProductBySlug = vi.fn();
  const openStockOrder = vi.fn();
  let response: ResponseInit;

  function create() {
    const fixture = TestBed.createComponent(ProductDetailComponent);
    fixture.detectChanges();
    return {
      page: fixture.componentInstance,
      bar: () => {
        fixture.detectChanges();
        return (fixture.nativeElement as HTMLElement).querySelector('.hs-buy-bar')!.textContent;
      },
      text: () => (fixture.nativeElement as HTMLElement).textContent ?? '',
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
        { provide: WhatsappService, useValue: { openStockOrder } },
      ],
    });
  });

  it('should order the chosen size', () => {
    const { page } = create();
    page.selectSize('M');
    page.onOrderWhatsApp();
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
    expect(create().page.selectedSize()).toBe('M');
  });

  it('should ask for the size instead of choosing one for the customer', () => {
    const { page } = create();
    page.onOrderWhatsApp();
    expect(openStockOrder).not.toHaveBeenCalled();
    expect(page.sizeError()).toBe(true);
  });
  it('should not allow ordering a sold-out product', () => {
    getProductBySlug.mockReturnValue(of(detail({ isAvailable: false })));
    const { page, text } = create();
    page.selectSize('M');
    page.onOrderWhatsApp();
    expect(openStockOrder).not.toHaveBeenCalled();
    expect(text()).toContain('Prenda agotada');
    expect(text()).not.toContain('Pedir por WhatsApp');
  });
  it('should treat a product without any size in stock as sold out', () => {
    getProductBySlug.mockReturnValue(
      of(detail({ sizes: [{ id: 1, label: 'S', inStock: false }] })),
    );
    expect(create().page.canOrder()).toBe(false);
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
    const { page, bar } = create();
    expect(bar()).toContain('Elegir talla');
    page.selectSize('M');
    expect(bar()).toContain('Pedir por WhatsApp');
    expect(bar()).toContain('Talla M');
  });
});
