import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { NEVER, Observable, of, throwError } from 'rxjs';
import { stubBrowserApis } from '../../../testing/fixtures';
import { ApiClient } from '../../core/api';
import { DEFAULT_STORE_SETTINGS, SettingsService } from '../../core/settings';
import { StoreSettingsDto } from '../../shared/contracts';
import { HomeComponent } from './home.component';

/** El inicio reparte los ajustes y conecta los botones de sus secciones con WhatsApp. */
describe('HomeComponent', () => {
  let open: ReturnType<typeof vi.spyOn>;

  async function create(settings$: Observable<StoreSettingsDto>): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        MessageService,
        {
          provide: ApiClient,
          useValue: {
            getSettings: () => settings$,
            getFeaturedProducts: () => NEVER,
            getCategories: () => NEVER,
            getFaqs: () => NEVER,
          },
        },
      ],
    });
    await TestBed.compileComponents(); // las secciones diferidas se cargan aparte
    TestBed.inject(SettingsService).load().subscribe();
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  const askForAccount = (root: HTMLElement) =>
    root.querySelector<HTMLButtonElement>('.hs-delivery__link')!.click();

  beforeEach(() => {
    stubBrowserApis();
    open = vi.spyOn(window, 'open').mockReturnValue({} as Window);
  });
  afterEach(() => vi.restoreAllMocks());

  it('should show the deposit and days set in the panel', async () => {
    const { textContent: text } = await create(
      of({ ...DEFAULT_STORE_SETTINGS, depositPercentage: 30, sheinMaxDays: 25 }),
    );
    expect(text).toContain('Reserva con el 30%');
    expect(text).toContain('15 a 25 días');
  });

  it('should ask for the bank account by WhatsApp', async () => {
    askForAccount(await create(of({ ...DEFAULT_STORE_SETTINGS, whatsAppNumber: '8295551234' })));
    expect(decodeURIComponent(String(open.mock.calls[0][0]))).toContain('números de cuenta');
  });

  it.each([
    ['the API fails', throwError(() => new Error('500'))],
    ['the API never answers', NEVER],
  ])('should show the default 50%% deposit when %s', async (_, settings$) => {
    expect((await create(settings$)).textContent).toContain('Reserva con el 50%');
  });

  it('should not open WhatsApp when the store has no number', async () => {
    askForAccount(await create(of({ ...DEFAULT_STORE_SETTINGS, whatsAppNumber: '' })));
    expect(open).not.toHaveBeenCalled();
  });

  it('should write to the default store number when the API fails', async () => {
    askForAccount(await create(throwError(() => new Error('500'))));
    expect(String(open.mock.calls[0][0])).toContain('wa.me/18097783748?');
  });
});
