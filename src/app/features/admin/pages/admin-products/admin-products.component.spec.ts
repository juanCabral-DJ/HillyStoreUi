import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { apiError, detail, pageOf, stubBrowserApis } from '../../../../../testing/fixtures';
import { ApiClient } from '../../../../core/api';
import { NotifyService } from '../../../../core/notify';
import { AdminProductsComponent } from './admin-products.component';

/** Comprueba que la página conecta los stores con las piezas visuales. */
describe('AdminProductsComponent', () => {
  const api = {
    getAdminProducts: vi.fn(),
    getAdminCategories: vi.fn(),
    updateProduct: vi.fn(),
    deleteProduct: vi.fn(),
  };
  const category = { id: 1, name: 'Vestidos', slug: 'vestidos', sortOrder: 1, isActive: true };

  async function create() {
    const fixture = TestBed.createComponent(AdminProductsComponent);
    await fixture.whenStable();
    const find = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
    const button = (text: string) =>
      [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === text)!;
    const click = async (target: HTMLElement) => {
      target.click();
      await fixture.whenStable();
    };
    document.body.append(fixture.nativeElement);
    return { find, button, click, text: () => document.body.textContent ?? '' };
  }

  beforeEach(() => {
    stubBrowserApis();
    Object.values(api).forEach((fn) => fn.mockReset());
    api.getAdminProducts.mockReturnValue(of(pageOf([detail()])));
    api.getAdminCategories.mockReturnValue(of([{ ...category, usesSizes: true }]));
    api.updateProduct.mockReturnValue(of(detail()));
    TestBed.configureTestingModule({
      providers: [
        { provide: ApiClient, useValue: api },
        { provide: NotifyService, useValue: { success: vi.fn(), error: vi.fn() } },
      ],
    });
  });

  it('should edit a product from its row and save what was written', async () => {
    const { find, button, click } = await create();
    await click(find('[aria-label="Editar Vestido Midi"]'));
    const name = find<HTMLInputElement>('#prodName');
    expect(name.value).toBe('Vestido Midi');
    name.value = 'Vestido Largo';
    name.dispatchEvent(new Event('input'));
    await click(button('M'));
    await click(button('Guardar cambios'));
    expect(api.updateProduct.mock.calls[0][1]).toMatchObject({
      name: 'Vestido Largo',
      sizes: [{ label: 'S', inStock: true }],
    });
  });
  it('should delete only after confirming', async () => {
    api.deleteProduct.mockReturnValue(of(undefined));
    const { find, button, click } = await create();
    await click(find('[aria-label="Eliminar Vestido Midi"]'));
    expect(api.deleteProduct).not.toHaveBeenCalled();
    await click(button('Eliminar'));
    expect(api.deleteProduct).toHaveBeenCalledWith(1);
  });

  it('should show why it was not saved without losing what was written', async () => {
    api.updateProduct.mockReturnValue(throwError(() => apiError(500, 'Base de datos caída')));
    const { find, button, click } = await create();
    await click(find('[aria-label="Editar Vestido Midi"]'));
    await click(button('Guardar cambios'));
    expect(find('hs-form-error').textContent).toContain('Base de datos caída');
    expect(find<HTMLInputElement>('#prodName').value).toBe('Vestido Midi');
  });
  it('should offer a retry when the list fails', async () => {
    api.getAdminProducts.mockReturnValueOnce(throwError(() => apiError(500)));
    const { find, click, text } = await create();
    expect(text()).toContain('No pudimos cargar el inventario');
    await click(find('hs-load-error button'));
    expect(text()).toContain('Vestido Midi');
  });
});
