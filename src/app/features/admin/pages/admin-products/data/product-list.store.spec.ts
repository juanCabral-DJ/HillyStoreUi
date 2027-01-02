import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { apiError, detail, pageOf } from '../../../../../../testing/fixtures';
import { ApiClient } from '../../../../../core/api';
import { NotifyService } from '../../../../../core/notify';
import { ProductListStore } from './product-list.store';

describe('ProductListStore', () => {
  const api = {
    getAdminProducts: vi.fn(),
    setProductAvailability: vi.fn(),
    deleteProduct: vi.fn(),
  };
  const notify = { success: vi.fn(), error: vi.fn() };

  function create() {
    const store = TestBed.inject(ProductListStore);
    TestBed.tick();
    return store;
  }

  beforeEach(() => {
    Object.values(api).forEach((fn) => fn.mockReset());
    Object.values(notify).forEach((fn) => fn.mockReset());
    api.getAdminProducts.mockReturnValue(of(pageOf([detail()])));
    TestBed.configureTestingModule({
      providers: [
        ProductListStore,
        { provide: ApiClient, useValue: api },
        { provide: NotifyService, useValue: notify },
      ],
    });
  });
  afterEach(() => vi.useRealTimers());

  it('should change the availability without asking for the list again', () => {
    api.setProductAvailability.mockReturnValue(of(undefined));
    const store = create();
    store.toggleAvailability(detail());
    expect(store.page()?.items[0].isAvailable).toBe(false);
    expect(api.getAdminProducts).toHaveBeenCalledTimes(1);
  });
  it('should search on the server and go back to page 1', () => {
    vi.useFakeTimers();
    const store = create();
    store.pageNumber.set(3);
    TestBed.tick();
    store.searchText.set('  jean ');
    TestBed.tick();
    vi.advanceTimersByTime(300);
    TestBed.tick();
    expect(api.getAdminProducts).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'jean', page: 1 }),
    );
  });
  it('should go to the previous page after deleting its last product', () => {
    api.deleteProduct.mockReturnValue(of(undefined));
    const store = create();
    store.pageNumber.set(2);
    TestBed.tick();
    store.removal.ask(detail());
    store.delete();
    expect(store.pageNumber()).toBe(1);
  });
  it('should keep the confirmation open when deleting fails', () => {
    api.deleteProduct.mockReturnValue(throwError(() => apiError(500)));
    const store = create();
    store.removal.ask(detail());
    store.delete();
    expect(store.removal.target()).not.toBeNull();
    expect(notify.error).toHaveBeenCalled();
  });
  it('should keep the availability when the change fails', () => {
    api.setProductAvailability.mockReturnValue(throwError(() => apiError(500)));
    const store = create();
    store.toggleAvailability(detail());
    expect(store.page()?.items[0].isAvailable).toBe(true);
    expect(store.togglingId()).toBeNull();
    expect(notify.error).toHaveBeenCalled();
  });
  it('should ignore a double click while deleting', () => {
    api.deleteProduct.mockReturnValue(new Subject());
    const store = create();
    store.removal.ask(detail());
    store.delete();
    store.delete();
    expect(api.deleteProduct).toHaveBeenCalledTimes(1);
  });
});
