import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { apiError, stubBrowserApis } from '../../../../../testing/fixtures';
import { ApiClient } from '../../../../core/api';
import { NotifyService } from '../../../../core/notify';
import { SeoService } from '../../../../core/seo';
import { CategoryDto } from '../../../../shared/contracts';
import { AdminCategoriesComponent } from './admin-categories.component';

describe('AdminCategoriesComponent', () => {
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
    const fixture = TestBed.createComponent(AdminCategoriesComponent);
    TestBed.tick();
    return fixture.componentInstance;
  }

  beforeEach(() => {
    stubBrowserApis();
    Object.values(api).forEach((fn) => fn.mockReset());
    Object.values(notify).forEach((fn) => fn.mockReset());
    api.getAdminCategories.mockReturnValue(of([category]));
    api.updateCategory.mockReturnValue(of(category));
    TestBed.configureTestingModule({
      providers: [
        { provide: ApiClient, useValue: api },
        { provide: NotifyService, useValue: notify },
        { provide: SeoService, useValue: { setPageSeo: () => undefined } },
      ],
    });
  });

  it('should keep the current photo by not sending it', () => {
    const page = create();
    page.openModal(category);
    page.saveCategory();
    expect(api.updateCategory.mock.calls[0][1]).not.toHaveProperty('imageUrl');
    expect(page.isModalOpen()).toBe(false);
  });
  it('should keep the slug when renaming so shared links still work', () => {
    const page = create();
    page.openModal({ ...category, name: 'Pantalones & Jeans', slug: 'pantalones' });
    page.formName.set('Jeans');
    page.saveCategory();
    expect(api.updateCategory.mock.calls[0][1]).toMatchObject({
      name: 'Jeans',
      slug: 'pantalones',
    });
  });
  it('should let the server choose the slug of a new category', () => {
    api.createCategory.mockReturnValue(of(category));
    const page = create();
    page.openModal(null);
    page.formName.set('Bolsos');
    page.saveCategory();
    expect(api.createCategory.mock.calls[0][0]).not.toHaveProperty('slug');
  });
  it('should send an empty photo to remove it', () => {
    const page = create();
    page.openModal(category);
    page.formImageRemoved.set(true);
    page.saveCategory();
    expect(api.updateCategory.mock.calls[0][1]).toMatchObject({ imageUrl: '' });
  });

  it('should not lose the audience when editing something else', () => {
    const page = create();
    page.openModal({ ...category, audience: 'Hombres' });
    page.saveCategory();
    expect(api.updateCategory.mock.calls[0][1]).toMatchObject({ audience: 'Hombres' });
  });
  it('should send null for both audiences when the server does not know the field', () => {
    const page = create();
    page.openModal(category);
    page.saveCategory();
    expect(api.updateCategory.mock.calls[0][1]).toMatchObject({ audience: null });
  });

  it('should reject an empty name', () => {
    const page = create();
    page.openModal(null);
    page.formName.set('  ');
    page.saveCategory();
    expect(api.createCategory).not.toHaveBeenCalled();
    expect(page.formError()).not.toBeNull();
  });
  it('should keep the form open when the name already exists', () => {
    api.updateCategory.mockReturnValue(throwError(() => apiError(409, 'Ya existe')));
    const page = create();
    page.openModal(category);
    page.saveCategory();
    expect(page.isModalOpen()).toBe(true);
    expect(page.formError()).toContain('Ya existe');
  });
  it('should ignore a double click while saving', () => {
    api.updateCategory.mockReturnValue(new Subject());
    const page = create();
    page.openModal(category);
    page.saveCategory();
    page.saveCategory();
    expect(api.updateCategory).toHaveBeenCalledTimes(1);
  });
  it('should explain why a category in use was not deleted', () => {
    const conflict = apiError(409, 'Tiene prendas');
    api.deleteCategory.mockReturnValue(throwError(() => conflict));
    const page = create();
    page.toDelete.set(category);
    page.deleteCategory();
    expect(notify.error).toHaveBeenCalledWith(conflict, expect.any(String));
    expect(page.toDelete()).toBe(category);
  });
});
