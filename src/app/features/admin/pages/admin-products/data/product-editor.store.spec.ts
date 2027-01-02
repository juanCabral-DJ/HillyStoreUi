import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { apiError, detail, pageOf, stubBrowserApis } from '../../../../../../testing/fixtures';
import { ApiClient } from '../../../../../core/api';
import { NotifyService } from '../../../../../core/notify';
import { ProductDraft, categoriesFor, withAudience, withCategory } from './product-draft';
import { ProductEditorStore } from './product-editor.store';
import { ProductListStore } from './product-list.store';
import { removePhoto } from './product-photos';

describe('ProductEditorStore', () => {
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
    const store = TestBed.inject(ProductEditorStore);
    TestBed.tick();
    return store;
  }
  const change = (store: ProductEditorStore, edit: (draft: ProductDraft) => ProductDraft) =>
    store.dialog.draft.update(edit);
  const write = (store: ProductEditorStore, changes: Partial<ProductDraft>) =>
    change(store, (draft) => ({ ...draft, ...changes }));
  const writePhotos = (store: ProductEditorStore, changes: Partial<ProductDraft['photos']>) =>
    change(store, (draft) => ({ ...draft, photos: { ...draft.photos, ...changes } }));
  const removeSaved = (store: ProductEditorStore, id: number) =>
    change(store, (draft) => ({ ...draft, photos: removePhoto(draft.photos, id) }));
  const chooseAudience = (store: ProductEditorStore, audience: 'Mujeres' | 'Hombres') =>
    change(store, (draft) =>
      withAudience(draft, audience, store.categories(), store.dialog.editing()),
    );
  function fillNew(store: ProductEditorStore) {
    store.create();
    write(store, { name: 'Vestido', price: 1200 });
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
        ProductListStore,
        ProductEditorStore,
        { provide: ApiClient, useValue: api },
        { provide: NotifyService, useValue: notify },
      ],
    });
  });

  it('should create the product with its photo and close', () => {
    const store = create();
    fillNew(store);
    writePhotos(store, { file: photo });
    store.save();
    expect(api.uploadProductImage).toHaveBeenCalledWith(9, photo, { isPrimary: true });
    expect(store.dialog.isOpen()).toBe(false);
    expect(notify.success).toHaveBeenCalledWith('Prenda creada');
  });
  it('should delete the photo on the server when it was removed', () => {
    const store = create();
    store.edit(detail({ images: [image] }));
    removeSaved(store, 7);
    expect(api.deleteProductImage).not.toHaveBeenCalled();
    store.save();
    expect(api.deleteProductImage).toHaveBeenCalledWith(1, 7);
  });
  it('should change the main photo and add the new one without replacing it', () => {
    const store = create();
    store.edit(detail({ images: [image, { ...image, id: 8, isPrimary: false }] }));
    writePhotos(store, { primaryId: 8 });
    writePhotos(store, { file: photo });
    store.save();
    expect(api.setPrimaryProductImage).toHaveBeenCalledWith(1, 8);
    expect(api.uploadProductImage).toHaveBeenCalledWith(1, photo, { isPrimary: false });
  });
  it('should not make a removed photo the main one', () => {
    const store = create();
    store.edit(detail({ images: [image] }));
    writePhotos(store, { primaryId: 7 });
    removeSaved(store, 7);
    store.save();
    expect(api.setPrimaryProductImage).not.toHaveBeenCalled();
  });
  it('should not delete a photo twice when a later step fails', () => {
    api.uploadProductImage.mockReturnValueOnce(throwError(() => apiError(413)));
    const store = create();
    store.edit(detail({ images: [image] }));
    removeSaved(store, 7);
    writePhotos(store, { file: photo });
    store.save();
    expect(store.dialog.isOpen()).toBe(true);
    expect(store.dialog.editing()?.images).toEqual([]);
    store.save();
    expect(api.deleteProductImage).toHaveBeenCalledTimes(1);
    expect(api.uploadProductImage).toHaveBeenCalledTimes(2);
    expect(store.dialog.isOpen()).toBe(false);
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
    const ids = (store: ProductEditorStore) =>
      categoriesFor(store.dialog.draft().audience, store.categories(), store.dialog.editing()).map(
        (c) => c.id,
      );
    beforeEach(() =>
      api.getAdminCategories.mockReturnValue(
        of([cat(1, 'Mujeres'), cat(2, 'Hombres'), cat(3, null), cat(4)]),
      ),
    );

    it('should list only the categories of the chosen audience and the shared ones', () => {
      const store = create();
      store.create();
      expect(ids(store)).toEqual([1, 3, 4]);
      chooseAudience(store, 'Hombres');
      expect(ids(store)).toEqual([2, 3, 4]);
    });
    it('should keep a shared category when the audience changes', () => {
      const store = create();
      store.create();
      change(store, (draft) => withCategory(draft, 3, store.categories()));
      chooseAudience(store, 'Hombres');
      expect(store.dialog.draft().categoryId).toBe(3);
    });
    it('should ask for another category when the chosen one does not apply', () => {
      const store = create();
      fillNew(store);
      chooseAudience(store, 'Hombres');
      expect(store.dialog.draft().categoryId).toBeNull();
      store.save();
      expect(api.createProduct).not.toHaveBeenCalled();
      expect(store.dialog.error()).toContain('categoría');
    });
    it('should not drop the category of an older product that does not match', () => {
      const store = create();
      store.edit(detail({ audience: 'Hombres', categoryId: 1 }));
      expect(ids(store)).toEqual([1, 2, 3, 4]);
      store.save();
      expect(api.updateProduct.mock.calls[0][1]).toMatchObject({ categoryId: 1 });
    });
    it('should open without a category when none applies', () => {
      api.getAdminCategories.mockReturnValue(of([cat(2, 'Hombres')]));
      const store = create();
      store.create();
      expect(store.dialog.isOpen()).toBe(true);
      expect(store.dialog.draft().categoryId).toBeNull();
    });
  });

  it('should keep the form open with the data when saving fails', () => {
    api.createProduct.mockReturnValue(throwError(() => apiError(500, 'Base de datos caída')));
    const store = create();
    fillNew(store);
    store.save();
    expect(store.dialog.isOpen()).toBe(true);
    expect(store.dialog.draft().name).toBe('Vestido');
    expect(store.dialog.error()).toContain('Base de datos caída');
    expect(store.dialog.saving()).toBe(false);
  });
  it('should not create the product twice when only the photo fails', () => {
    api.uploadProductImage.mockReturnValueOnce(throwError(() => apiError(413)));
    const store = create();
    fillNew(store);
    writePhotos(store, { file: photo });
    store.save();
    expect(store.dialog.isOpen()).toBe(true);
    store.save();
    expect(api.createProduct).toHaveBeenCalledTimes(1);
    expect(api.updateProduct).toHaveBeenCalledTimes(1);
    expect(store.dialog.isOpen()).toBe(false);
  });
  it('should ignore a double click while saving', () => {
    api.createProduct.mockReturnValue(new Subject());
    const store = create();
    fillNew(store);
    store.save();
    store.save();
    store.dialog.close();
    expect(api.createProduct).toHaveBeenCalledTimes(1);
    expect(store.dialog.isOpen()).toBe(true);
  });
  it.each([null, 0, -5, NaN, 100_000_000])('should reject the price %s', (price) => {
    const store = create();
    fillNew(store);
    write(store, { price });
    store.save();
    expect(api.createProduct).not.toHaveBeenCalled();
    expect(store.dialog.error()).toContain('precio');
  });
  it.each(['', '   ', 'x'.repeat(181)])('should reject an invalid name', (name) => {
    const store = create();
    fillNew(store);
    write(store, { name });
    store.save();
    expect(api.createProduct).not.toHaveBeenCalled();
  });
  it('should not invent categories when they fail to load', () => {
    api.getAdminCategories.mockReturnValue(throwError(() => apiError(500)));
    const store = create();
    store.create();
    expect(store.categories()).toEqual([]);
    expect(store.dialog.isOpen()).toBe(false);
    expect(notify.warn).toHaveBeenCalled();
  });
});
