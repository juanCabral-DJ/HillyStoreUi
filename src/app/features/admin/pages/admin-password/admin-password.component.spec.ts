import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { apiError } from '../../../../../testing/fixtures';
import { ApiClient } from '../../../../core/api';
import { AuthService } from '../../../../core/auth';
import { NotifyService } from '../../../../core/notify';
import { SeoService } from '../../../../core/seo';
import { AdminPasswordComponent } from './admin-password.component';

const CURRENT = 'clave-actual-123';
const NEXT = 'clave-nueva-4567';

describe('AdminPasswordComponent', () => {
  const api = { changePassword: vi.fn() };
  const notify = { success: vi.fn() };

  function create(current = CURRENT, next = NEXT, confirmation = next) {
    const page = TestBed.createComponent(AdminPasswordComponent).componentInstance;
    page.current.set(current);
    page.next.set(next);
    page.confirmation.set(confirmation);
    return page;
  }

  beforeEach(() => {
    api.changePassword.mockReset().mockReturnValue(of(undefined));
    notify.success.mockReset();
    TestBed.configureTestingModule({
      providers: [
        { provide: ApiClient, useValue: api },
        { provide: AuthService, useValue: { user: () => null } },
        { provide: NotifyService, useValue: notify },
        { provide: SeoService, useValue: { setPageSeo: () => undefined } },
      ],
    });
  });

  it('should change the password and clear the form', () => {
    const page = create();
    page.onSave();
    expect(api.changePassword).toHaveBeenCalledWith({
      currentPassword: CURRENT,
      newPassword: NEXT,
    });
    expect([page.current(), page.next(), page.confirmation()]).toEqual(['', '', '']);
    expect(notify.success).toHaveBeenCalled();
  });
  it('should accept exactly 72 bytes', () => {
    create(CURRENT, 'ñ'.repeat(36)).onSave();
    expect(api.changePassword).toHaveBeenCalled();
  });

  it.each([
    ['', NEXT, NEXT],
    [CURRENT, 'corta', 'corta'],
    [CURRENT, 'ñ'.repeat(37), 'ñ'.repeat(37)],
    [CURRENT, CURRENT, CURRENT],
    [CURRENT, NEXT, `${NEXT} `],
  ])(
    'should reject invalid data without calling the server (%#)',
    (current, next, confirmation) => {
      const page = create(current, next, confirmation);
      page.onSave();
      expect(api.changePassword).not.toHaveBeenCalled();
      expect(page.errorMessage()).not.toBeNull();
    },
  );
  it('should keep the form and show why the server rejected it', () => {
    api.changePassword.mockReturnValue(throwError(() => apiError(400, 'La actual es incorrecta')));
    const page = create();
    page.onSave();
    expect(page.errorMessage()).toContain('La actual es incorrecta');
    expect(page.next()).toBe(NEXT);
    expect(page.saving()).toBe(false);
  });
  it('should ignore a double click while saving', () => {
    api.changePassword.mockReturnValue(new Subject());
    const page = create();
    page.onSave();
    page.onSave();
    expect(api.changePassword).toHaveBeenCalledTimes(1);
  });
});
