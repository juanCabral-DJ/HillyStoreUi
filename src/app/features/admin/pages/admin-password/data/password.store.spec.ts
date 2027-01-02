import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { apiError } from '../../../../../../testing/fixtures';
import { ApiClient } from '../../../../../core/api';
import { NotifyService } from '../../../../../core/notify';
import { PasswordStore } from './password.store';

const CURRENT = 'clave-actual-123';
const NEXT = 'clave-nueva-4567';

describe('PasswordStore', () => {
  const api = { changePassword: vi.fn() };
  const notify = { success: vi.fn() };

  function create(current = CURRENT, next = NEXT, confirmation = next) {
    const store = TestBed.inject(PasswordStore);
    store.draft.set({ current, next, confirmation });
    return store;
  }

  beforeEach(() => {
    api.changePassword.mockReset().mockReturnValue(of(undefined));
    notify.success.mockReset();
    TestBed.configureTestingModule({
      providers: [
        PasswordStore,
        { provide: ApiClient, useValue: api },
        { provide: NotifyService, useValue: notify },
      ],
    });
  });

  it('should change the password and clear the form', () => {
    const store = create();
    store.save();
    expect(api.changePassword).toHaveBeenCalledWith({
      currentPassword: CURRENT,
      newPassword: NEXT,
    });
    expect(store.draft()).toEqual({ current: '', next: '', confirmation: '' });
    expect(notify.success).toHaveBeenCalled();
  });
  it('should accept exactly 72 bytes', () => {
    create(CURRENT, 'ñ'.repeat(36)).save();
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
      const store = create(current, next, confirmation);
      store.save();
      expect(api.changePassword).not.toHaveBeenCalled();
      expect(store.error()).not.toBeNull();
    },
  );
  it('should keep the form and show why the server rejected it', () => {
    api.changePassword.mockReturnValue(throwError(() => apiError(400, 'La actual es incorrecta')));
    const store = create();
    store.save();
    expect(store.error()).toContain('La actual es incorrecta');
    expect(store.draft().next).toBe(NEXT);
    expect(store.saving()).toBe(false);
  });
  it('should ignore a double click while saving', () => {
    api.changePassword.mockReturnValue(new Subject());
    const store = create();
    store.save();
    store.save();
    expect(api.changePassword).toHaveBeenCalledTimes(1);
  });
});
