import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiError } from '../../shared/contracts';
import { apiErrorInterceptor } from './api-error.interceptor';
import { API_BASE_URL, AUTH_TOKEN_PROVIDER, SESSION_EXPIRED_HANDLER } from './api.tokens';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  const expired = vi.fn();
  let token: string | null;
  let http: HttpClient;
  let backend: HttpTestingController;

  beforeEach(() => {
    token = 'abc';
    expired.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor, apiErrorInterceptor])),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: '/api' },
        { provide: AUTH_TOKEN_PROVIDER, useValue: () => token },
        { provide: SESSION_EXPIRED_HANDLER, useValue: expired },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });
  afterEach(() => backend.verify());

  it('should send the token to admin endpoints', () => {
    http.get('/api/admin/faqs').subscribe();
    const req = backend.expectOne('/api/admin/faqs');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush([]);
  });
  it('should send the token when changing the password', () => {
    http.post('/api/auth/change-password', {}).subscribe();
    const req = backend.expectOne('/api/auth/change-password');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush(null);
  });
  it('should not send the token to public endpoints', () => {
    http.get('/api/products').subscribe();
    const req = backend.expectOne('/api/products');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });

  it('should close the session on 401 with empty body and still report the error', () => {
    let error: ApiError | undefined;
    http.get('/api/admin/faqs').subscribe({ error: (e: ApiError) => (error = e) });
    backend.expectOne('/api/admin/faqs').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(expired).toHaveBeenCalledTimes(1);
    expect(error?.status).toBe(401);
  });
  it('should keep the session when the login itself is rejected', () => {
    http.post('/api/auth/login', {}).subscribe({ error: () => undefined });
    backend.expectOne('/api/auth/login').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(expired).not.toHaveBeenCalled();
  });
  it.each([403, 409, 500])('should keep the session on %i', (status) => {
    http.get('/api/admin/faqs').subscribe({ error: () => undefined });
    backend.expectOne('/api/admin/faqs').flush(null, { status, statusText: 'Error' });
    expect(expired).not.toHaveBeenCalled();
  });
  it('should not add an empty Authorization header without session', () => {
    token = null;
    http.get('/api/admin/faqs').subscribe();
    const req = backend.expectOne('/api/admin/faqs');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });
});
