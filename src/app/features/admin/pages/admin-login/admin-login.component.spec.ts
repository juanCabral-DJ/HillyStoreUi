import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';
import { apiError, stubBrowserApis } from '../../../../../testing/fixtures';
import { AuthService } from '../../../../core/auth';
import { AdminLoginComponent } from './admin-login.component';

describe('AdminLoginComponent', () => {
  const login = vi.fn();
  const credentials = { email: 'ana@test.com', password: 'clave-123' };

  function create(params: Record<string, string> = {}) {
    stubBrowserApis();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { login, isAuthenticated: () => false } },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap(params) } },
        },
      ],
    });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(AdminLoginComponent);
    fixture.detectChanges();
    return { fixture, page: fixture.componentInstance, navigate };
  }

  beforeEach(() => login.mockReset().mockReturnValue(of({})));

  it('should send what was written in the card', async () => {
    const { fixture, navigate } = create();
    await fixture.whenStable(); // ngModel se registra después de pintar
    const root = fixture.nativeElement as HTMLElement;
    for (const [id, value] of [
      ['adminEmail', ' ana@test.com '],
      ['adminPassword', 'clave-123'],
    ]) {
      const field = root.querySelector<HTMLInputElement>(`#${id}`)!;
      field.value = value;
      field.dispatchEvent(new Event('input'));
    }
    root.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    expect(login).toHaveBeenCalledWith(credentials);
    expect(navigate).toHaveBeenCalledWith('/admin/productos');
  });
  it('should go back to the page that was asked for', () => {
    const { page, navigate } = create({ returnUrl: '/admin/ajustes', expired: '1' });
    expect(page.sessionExpired()).toBe(true);
    page.login(credentials);
    expect(navigate).toHaveBeenCalledWith('/admin/ajustes');
  });

  it.each(['https://malo.com', '//malo.com', '/catalogo'])(
    'should never leave the panel with returnUrl=%s',
    (returnUrl) => {
      const { page, navigate } = create({ returnUrl });
      page.login(credentials);
      expect(navigate).toHaveBeenCalledWith('/admin/productos');
    },
  );
  it('should not call the server with empty fields', () => {
    const { page } = create();
    page.login({ email: '', password: '' });
    expect(login).not.toHaveBeenCalled();
    expect(page.errorMessage()).not.toBeNull();
  });
  it('should show why it could not enter', () => {
    login.mockReturnValue(throwError(() => apiError(401, 'Credenciales incorrectas')));
    const { page, navigate } = create();
    page.login(credentials);
    expect(page.errorMessage()).toContain('Credenciales incorrectas');
    expect(page.isLoading()).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });
  it('should ignore a double click', () => {
    login.mockReturnValue(new Subject());
    const { page } = create();
    page.login(credentials);
    page.login(credentials);
    expect(login).toHaveBeenCalledTimes(1);
  });
});
