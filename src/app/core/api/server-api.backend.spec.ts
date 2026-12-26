import { FetchBackend, HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { NEVER, of } from 'rxjs';
import { SERVER_API_ORIGIN, SERVER_API_TIMEOUT_MS, ServerApiBackend } from './server-api.backend';

describe('ServerApiBackend', () => {
  const handle = vi.spyOn(FetchBackend.prototype, 'handle');

  function send(url: string, origin: string | null = 'https://api.test') {
    TestBed.configureTestingModule({
      providers: [ServerApiBackend, { provide: SERVER_API_ORIGIN, useValue: origin }],
    });
    return TestBed.inject(ServerApiBackend).handle(new HttpRequest('GET', url));
  }
  const sentUrl = () => (handle.mock.calls[0][0] as HttpRequest<unknown>).url;

  beforeEach(() => handle.mockReset().mockReturnValue(of(new HttpResponse())));
  afterEach(() => vi.useRealTimers());
  afterAll(() => handle.mockRestore());

  it('should send relative API calls to the backend', () => {
    send('/api/faqs').subscribe();
    expect(sentUrl()).toBe('https://api.test/api/faqs');
  });
  it('should replace the store host that Angular adds during SSR', () => {
    send('https://tienda.do/api/products?page=2').subscribe();
    expect(sentUrl()).toBe('https://api.test/api/products?page=2');
  });

  it('should leave other URLs alone', () => {
    send('https://otro.test/apidocs').subscribe();
    expect(sentUrl()).toBe('https://otro.test/apidocs');
  });
  it('should leave the URL alone without API_URL', () => {
    send('http://localhost:5000/api/faqs', null).subscribe();
    expect(sentUrl()).toBe('http://localhost:5000/api/faqs');
  });
  it('should fail instead of blocking the page when the backend is asleep', () => {
    vi.useFakeTimers();
    handle.mockReturnValue(NEVER);
    let error: unknown;
    send('/api/faqs').subscribe({ error: (e) => (error = e) });
    vi.advanceTimersByTime(SERVER_API_TIMEOUT_MS);
    expect(error).toBeInstanceOf(HttpErrorResponse);
  });
});
