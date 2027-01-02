import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { listItem } from '../../../../testing/fixtures';
import { ProductListItemDto } from '../../contracts';
import { ProductCardComponent } from './product-card.component';

describe('ProductCardComponent', () => {
  function create(over: Partial<ProductListItemDto>): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ProductCardComponent);
    fixture.componentRef.setInput('product', listItem(over));
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  it('should show the price of today and the sizes', () => {
    const root = create({});
    expect(root.textContent).toContain('RD$ 1,500');
    expect(root.textContent).toContain('Tallas S, M');
    expect(root.querySelector('.hs-tag')).toBeNull();
  });
  it('should cross out the normal price when there is an offer', () => {
    const root = create({ price: 1200, originalPrice: 1500 });
    expect(root.querySelector('s')!.textContent).toBe('Antes RD$ 1,500');
    expect(root.querySelector('.hs-tag')!.textContent).toBe('Oferta');
  });

  it.each([null, undefined, 0, 1200, 900])(
    'should not cross out a normal price of %s: it is not a discount',
    (originalPrice) => expect(create({ price: 1200, originalPrice }).querySelector('s')).toBeNull(),
  );
  it('should say sold out before offer', () => {
    const root = create({ isAvailable: false, price: 1200, originalPrice: 1500 });
    expect(root.querySelector('.hs-tag')!.textContent).toBe('Agotada');
  });
  it('should show no sizes when the product has none', () => {
    expect(create({ availableSizes: [] }).querySelector('.sizes')).toBeNull();
  });
});
