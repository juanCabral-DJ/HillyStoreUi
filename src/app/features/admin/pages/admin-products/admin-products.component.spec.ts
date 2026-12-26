import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { apiError, detail, pageOf, stubBrowserApis } from '../../../../../testing/fixtures';
import { ApiClient } from '../../../../core/api';
import { NotifyService } from '../../../../core/notify';
import { SeoService } from '../../../../core/seo';
import { AdminProductsComponent } from './admin-products.component';

describe('AdminProductsComponent', () => {
  const api = {
    getAdminProducts: vi.fn(),
    getAdminCategories: vi.fn(),
    createProduct: vi.fn(),
    updateProduct: vi.fn(),
    uploadProductImage: vi.fn(),
    deleteProductImage: vi.fn(),
    setPrimaryProductImage: vi.fn(),
    deleteProduct: vi.fn(),
  };
  const notify = { success: vi.fn(), warn: vi.fn(), error: vi.fn() };
  const photo = new File(['x'], 'foto.png', { type: 'image/png' });
  const image = { id: 7, url: '/uploads/a.webp', sortOrder: 0, isPrimary: true };

  function create() {
    const fixture = TestBed.createComponent(AdminProductsComponent);
    TestBed.tick();
    return fixture.componentInstance;
  }
  function fillNew(page: AdminProductsComponent) {
    page.openCreateModal();
    page.formName.set('Vestido');
    page.formPrice.set(1200);
  }

  beforeEach(() => {
    stubBrowserApis();
    Object.values(api).forEach((fn) => fn.mockReset());
    Object.values(notify).forEach((fn) => fn.mockReset());
    api.getAdminProducts.mockReturnValue(of(pageOf([detail()])));
    api.getAdminCategories.mockReturnValue(
      of([
        {
          id: 1,
          name: 'Vestidos',
          slug: 'vestidos',
          usesSizes: true,
          sortOrder: 1,
          isActive: true,
        },
      ]),
    );
    api.createProduct.mockReturnValue(of(detail({ id: 9 })));
    api.updateProduct.mockReturnValue(of(detail({ images: [image] })));
    api.uploadProductImage.mockReturnValue(of(image));
    api.deleteProductImage.mockReturnValue(of(undefined));
    api.setPrimaryProductImage.mockReturnValue(of(undefined));
    TestBed.configureTestingModule({
      providers: [
        { provide: ApiClient, useValue: api },
        { provide: NotifyService, useValue: notify },
        { provide: SeoService, useValue: { setPageSeo: () => undefined } },
      ],
    });
  });
  afterEach(() => vi.useRealTimers());

  it('should create the product with its photo and close', () => {
    const page = create();
    fillNew(page);
    page.formFile.set(photo);
    page.saveProduct();
    expect(api.uploadProductImage).toHaveBeenCalledWith(9, photo, { isPrimary: true });
    expect(page.isModalOpen()).toBe(false);
    expect(notify.success).toHaveBeenCalledWith('Prenda creada');
  });
  it('should delete the photo on the server when it was removed', () => {
    const page = create();
    page.openEditModal(detail({ images: [image] }));
    page.removeImage(7);
    expect(api.deleteProductImage).not.toHaveBeenCalled();
    page.saveProduct();
    expect(api.deleteProductImage).toHaveBeenCalledWith(1, 7);
  });
  it('should change the main photo and add the new one without replacing it', () => {
    const page = create();
    page.openEditModal(detail({ images: [image, { ...image, id: 8, isPrimary: false }] }));
    page.primaryImageId.set(8);
    page.formFile.set(photo);
    page.saveProduct();
    expect(api.setPrimaryProductImage).toHaveBeenCalledWith(1, 8);
    expect(api.uploadProductImage).toHaveBeenCalledWith(1, photo, { isPrimary: false });
  });
  it('should not make a removed photo the main one', () => {
    const page = create();
    page.openEditModal(detail({ images: [image] }));
    page.primaryImageId.set(7);
    page.removeImage(7);
    page.saveProduct();
    expect(api.setPrimaryProductImage).not.toHaveBeenCalled();
  });
  it('should not delete a photo twice when a later step fails', () => {
    api.uploadProductImage.mockReturnValueOnce(throwError(() => apiError(413)));
    const page = create();
    page.openEditModal(detail({ images: [image] }));
    page.removeImage(7);
    page.formFile.set(photo);
    page.saveProduct();
    expect(page.isModalOpen()).toBe(true);
    expect(page.editing()?.images).toEqual([]);
    page.saveProduct();
    expect(api.deleteProductImage).toHaveBeenCalledTimes(1);
    expect(api.uploadProductImage).toHaveBeenCalledTimes(2);
    expect(page.isModalOpen()).toBe(false);
  });
  it('should add a custom size once, normalized', () => {
    const page = create();
    page.openEditModal(detail({ sizes: [] }));
    for (const text of [' 2xl ', '2XL', '   ']) {
      page.customSize.set(text);
      page.addCustomSize();
    }
    expect(page.formSizes()).toEqual([{ label: '2XL', inStock: true }]);
  });

  describe('categories by audience', () => {
    const cat = (id: number, audience?: 'Mujeres' | 'Hombres' | null) => ({
      id,
      name: `Categoría ${id}`,
      slug: `c-${id}`,
      usesSizes: true,
      sortOrder: id,
      isActive: true,
      audience,
    });
    const ids = (page: AdminProductsComponent) => page.formCategories().map((c) => c.id);
    beforeEach(() =>
      api.getAdminCategories.mockReturnValue(
        of([cat(1, 'Mujeres'), cat(2, 'Hombres'), cat(3, null), cat(4)]),
      ),
    );

    it('should list only the categories of the chosen audience and the shared ones', () => {
      const page = create();
      page.openCreateModal();
      expect(ids(page)).toEqual([1, 3, 4]);
      page.onAudienceChange('Hombres');
      expect(ids(page)).toEqual([2, 3, 4]);
    });
    it('should keep a shared category when the audience changes', () => {
      const page = create();
      page.openCreateModal();
      page.onCategoryChange(3);
      page.onAudienceChange('Hombres');
      expect(page.formCategoryId()).toBe(3);
    });
    it('should ask for another category when the chosen one does not apply', () => {
      const page = create();
      fillNew(page);
      page.onAudienceChange('Hombres');
      expect(page.formCategoryId()).toBeNull();
      page.saveProduct();
      expect(api.createProduct).not.toHaveBeenCalled();
      expect(page.formError()).toContain('categoría');
    });
    it('should not drop the category of an older product that does not match', () => {
      const page = create();
      page.openEditModal(detail({ audience: 'Hombres', categoryId: 1 }));
      expect(ids(page)).toEqual([1, 2, 3, 4]);
      page.saveProduct();
      expect(api.updateProduct.mock.calls[0][1]).toMatchObject({ categoryId: 1 });
    });
    it('should open without a category when none applies', () => {
      api.getAdminCategories.mockReturnValue(of([cat(2, 'Hombres')]));
      const page = create();
      page.openCreateModal();
      expect(page.isModalOpen()).toBe(true);
      expect(page.formCategoryId()).toBeNull();
    });
  });

  it('should keep the form open with the data when saving fails', () => {
    api.createProduct.mockReturnValue(throwError(() => apiError(500, 'Base de datos caída')));
    const page = create();
    fillNew(page);
    page.saveProduct();
    expect(page.isModalOpen()).toBe(true);
    expect(page.formName()).toBe('Vestido');
    expect(page.formError()).toContain('Base de datos caída');
    expect(page.saving()).toBe(false);
  });
  it('should not create the product twice when only the photo fails', () => {
    api.uploadProductImage.mockReturnValueOnce(throwError(() => apiError(413)));
    const page = create();
    fillNew(page);
    page.formFile.set(photo);
    page.saveProduct();
    expect(page.isModalOpen()).toBe(true);
    page.saveProduct();
    expect(api.createProduct).toHaveBeenCalledTimes(1);
    expect(api.updateProduct).toHaveBeenCalledTimes(1);
    expect(page.isModalOpen()).toBe(false);
  });
  it('should ignore a double click while saving', () => {
    api.createProduct.mockReturnValue(new Subject());
    const page = create();
    fillNew(page);
    page.saveProduct();
    page.saveProduct();
    page.closeModal();
    expect(api.createProduct).toHaveBeenCalledTimes(1);
    expect(page.isModalOpen()).toBe(true);
  });
  it.each([null, 0, -5, NaN, 100_000_000])('should reject the price %s', (price) => {
    const page = create();
    fillNew(page);
    page.formPrice.set(price);
    page.saveProduct();
    expect(api.createProduct).not.toHaveBeenCalled();
    expect(page.formError()).toContain('precio');
  });
  it.each(['', '   ', 'x'.repeat(181)])('should reject an invalid name', (name) => {
    const page = create();
    fillNew(page);
    page.formName.set(name);
    page.saveProduct();
    expect(api.createProduct).not.toHaveBeenCalled();
  });
  it('should not invent categories when they fail to load', () => {
    api.getAdminCategories.mockReturnValue(throwError(() => apiError(500)));
    const page = create();
    page.openCreateModal();
    expect(page.categories()).toEqual([]);
    expect(page.isModalOpen()).toBe(false);
    expect(notify.warn).toHaveBeenCalled();
  });
  it('should search on the server and go back to page 1', () => {
    vi.useFakeTimers();
    const page = create();
    page.pageNumber.set(3);
    TestBed.tick();
    page.searchFilter.set('  jean ');
    TestBed.tick();
    vi.advanceTimersByTime(300);
    TestBed.tick();
    expect(api.getAdminProducts).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'jean', page: 1 }),
    );
  });
  it('should go to the previous page after deleting its last product', () => {
    api.deleteProduct.mockReturnValue(of(undefined));
    const page = create();
    page.pageNumber.set(2);
    TestBed.tick();
    page.toDelete.set(detail());
    page.deleteProduct();
    expect(page.pageNumber()).toBe(1);
  });
  it('should keep the confirmation open when deleting fails', () => {
    api.deleteProduct.mockReturnValue(throwError(() => apiError(500)));
    const page = create();
    page.toDelete.set(detail());
    page.deleteProduct();
    expect(page.toDelete()).not.toBeNull();
    expect(notify.error).toHaveBeenCalled();
  });
});
