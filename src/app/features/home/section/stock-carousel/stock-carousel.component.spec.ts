import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { NEVER } from 'rxjs';
import { listItem, stubBrowserApis } from '../../../../../testing/fixtures';
import { ApiClient } from '../../../../core/api';
import { ProductListItemDto } from '../../../../shared/contracts';
import { LoadState } from '../../../../shared/utils';
import { StockCarouselComponent } from './stock-carousel.component';

describe('StockCarouselComponent', () => {
  const items = (count: number) =>
    Array.from({ length: count }, (_, i) => listItem({ id: i, slug: `p-${i}` }));

  function create(state: LoadState<ProductListItemDto[]>) {
    const fixture = TestBed.createComponent(StockCarouselComponent);
    fixture.componentRef.setInput('state', state);
    fixture.detectChanges();
    return { fixture, root: fixture.nativeElement as HTMLElement };
  }

  beforeEach(() => {
    stubBrowserApis();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        MessageService,
        { provide: ApiClient, useValue: { getSettings: () => NEVER } },
      ],
    });
  });

  it('should show each product once with named arrows', () => {
    const { root } = create({ status: 'ready', data: items(6) });
    expect(root.querySelectorAll('hs-product-card')).toHaveLength(6);
    expect(root.querySelector('[aria-label="Prendas siguientes"]')).not.toBeNull();
  });
  it('should move one screen with the arrows', () => {
    const { root } = create({ status: 'ready', data: items(6) });
    const row = root.querySelector('ul')!;
    const scrollBy = vi.fn();
    Object.assign(row, { scrollBy });
    Object.defineProperty(row, 'clientWidth', { value: 800 });
    root.querySelector<HTMLButtonElement>('[aria-label="Prendas anteriores"]')!.click();
    expect(scrollBy).toHaveBeenCalledWith({ left: -800 });
  });

  it('should never take the focus on load: it would scroll the home down', () => {
    const { root } = create({ status: 'ready', data: items(6) });
    expect(root.querySelector('[autofocus]')).toBeNull();
  });
  it('should hide the arrows when everything fits', () => {
    const { root } = create({ status: 'ready', data: items(4) });
    expect(root.querySelector('.hs-stock-arrow')).toBeNull();
  });
  it('should link to the catalog when there are no featured products', () => {
    const { root } = create({ status: 'ready', data: [] });
    expect(root.querySelector('.hs-stock-empty a')).not.toBeNull();
  });
  it('should offer a retry on error', () => {
    const { fixture, root } = create({ status: 'error', error: null });
    const retry = vi.fn();
    fixture.componentInstance.retry.subscribe(retry);
    root.querySelector<HTMLButtonElement>('hs-load-error button')!.click();
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
