import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { apiError, stubBrowserApis } from '../../../../../../testing/fixtures';
import { ApiClient } from '../../../../../core/api';
import { NotifyService } from '../../../../../core/notify';
import { CategoryDto } from '../../../../../shared/contracts';
import { CategoriesStore } from './categories.store';
import { CategoryDraft } from './category-draft';

describe('CategoriesStore', () => {
  const category: CategoryDto = {
    id: 1,
    name: 'Vestidos',
    slug: 'vestidos',
    usesSizes: true,
    sortOrder: 1,
    isActive: true,
    imageUrl: 'https://api.test/uploads/a.webp',
  };
  const api = {
    getAdminCategories: vi.fn(),
    createCategory: vi.fn(),
    updateCategory: vi.fn(),
    uploadCategoryImage: vi.fn(),
    deleteCategory: vi.fn(),
  };
  const notify = { success: vi.fn(), error: vi.fn() };

  function create() {
    const store = TestBed.inject(CategoriesStore);
    TestBed.tick();
    return store;
  }
  const write = (store: CategoriesStore, changes: Partial<CategoryDraft>) =>
    store.dialog.draft.update((draft) => ({ ...draft, ...changes }));

  beforeEach(() => {
    stubBrowserApis();
    Object.values(api).forEach((fn) => fn.mockReset());
    Object.values(notify).forEach((fn) => fn.mockReset());
    api.getAdminCategories.mockReturnValue(of([category]));
    api.updateCategory.mockReturnValue(of(category));
    TestBed.configureTestingModule({
      providers: [
        CategoriesStore,
        { provide: ApiClient, useValue: api },
        { provide: NotifyService, useValue: notify },
      ],
    });
  });

  it('should keep the current photo by not sending it', () => {
    const store = create();
    store.open(category);
    store.save();
    expect(api.updateCategory.mock.calls[0][1]).not.toHaveProperty('imageUrl');
    expect(store.dialog.isOpen()).toBe(false);
  });
  it('should keep the slug when renaming so shared links still work', () => {
    const store = create();
    store.open({ ...category, name: 'Pantalones & Jeans', slug: 'pantalones' });
    write(store, { name: 'Jeans' });
    store.save();
    expect(api.updateCategory.mock.calls[0][1]).toMatchObject({
      name: 'Jeans',
      slug: 'pantalones',
    });
  });
  it('should let the server choose the slug of a new category', () => {
    api.createCategory.mockReturnValue(of(category));
    const store = create();
    store.open(null);
    write(store, { name: 'Bolsos' });
    store.save();
    expect(api.createCategory.mock.calls[0][0]).not.toHaveProperty('slug');
  });
  it('should send an empty photo to remove it', () => {
    const store = create();
    store.open(category);
    write(store, { imageRemoved: true });
    store.save();
    expect(api.updateCategory.mock.calls[0][1]).toMatchObject({ imageUrl: '' });
  });

  it('should not lose the audience when editing something else', () => {
    const store = create();
    store.open({ ...category, audience: 'Hombres' });
    store.save();
    expect(api.updateCategory.mock.calls[0][1]).toMatchObject({ audience: 'Hombres' });
  });
  it('should send null for both audiences when the server does not know the field', () => {
    const store = create();
    store.open(category);
    store.save();
    expect(api.updateCategory.mock.calls[0][1]).toMatchObject({ audience: null });
  });

  it('should reject an empty name', () => {
    const store = create();
    store.open(null);
    write(store, { name: '  ' });
    store.save();
    expect(api.createCategory).not.toHaveBeenCalled();
    expect(store.dialog.error()).not.toBeNull();
  });
  it('should keep the form open when the name already exists', () => {
    api.updateCategory.mockReturnValue(throwError(() => apiError(409, 'Ya existe')));
    const store = create();
    store.open(category);
    store.save();
    expect(store.dialog.isOpen()).toBe(true);
    expect(store.dialog.error()).toContain('Ya existe');
  });
  it('should not create the category twice when only the photo fails', () => {
    api.createCategory.mockReturnValue(of(category));
    api.uploadCategoryImage.mockReturnValueOnce(throwError(() => apiError(413)));
    api.uploadCategoryImage.mockReturnValue(of(category));
    const store = create();
    store.open(null);
    write(store, { name: 'Vestidos', file: new File(['x'], 'a.png', { type: 'image/png' }) });
    store.save();
    expect(store.dialog.error()).toContain('falló la foto');
    store.save();
    expect(api.createCategory).toHaveBeenCalledTimes(1);
    expect(api.updateCategory).toHaveBeenCalledTimes(1);
    expect(store.dialog.isOpen()).toBe(false);
  });
  it('should ignore a double click while saving', () => {
    api.updateCategory.mockReturnValue(new Subject());
    const store = create();
    store.open(category);
    store.save();
    store.save();
    expect(api.updateCategory).toHaveBeenCalledTimes(1);
  });
  it('should explain why a category in use was not deleted', () => {
    const conflict = apiError(409, 'Tiene prendas');
    api.deleteCategory.mockReturnValue(throwError(() => conflict));
    const store = create();
    store.removal.ask(category);
    store.delete();
    expect(notify.error).toHaveBeenCalledWith(conflict, expect.any(String));
    expect(store.removal.target()).toBe(category);
  });
});
