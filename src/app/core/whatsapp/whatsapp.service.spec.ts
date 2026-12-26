import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NotifyService } from '../notify/notify.service';
import { PlatformService } from '../platform/platform.service';
import { DEFAULT_STORE_SETTINGS, SettingsService } from '../settings/settings.service';
import { WhatsappService } from './whatsapp.service';

describe('WhatsappService', () => {
  const number = signal('');
  const openExternalUrl = vi.fn();
  const warn = vi.fn();
  let service: WhatsappService;

  beforeEach(() => {
    number.set('8295551234');
    openExternalUrl.mockReset().mockReturnValue(true);
    warn.mockReset();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: SettingsService,
          useValue: {
            whatsAppNumber: number,
            depositPercentage: signal(40),
            settings: signal(DEFAULT_STORE_SETTINGS),
          },
        },
        {
          provide: PlatformService,
          useValue: { openExternalUrl, doc: { location: { origin: 'https://tienda.do' } } },
        },
        { provide: NotifyService, useValue: { warn } },
      ],
    });
    service = TestBed.inject(WhatsappService);
  });

  const sentText = () => new URL(openExternalUrl.mock.calls[0][0]).searchParams.get('text')!;

  it('should open the chat with product, size, price and link', () => {
    service.openStockOrder({
      productName: 'Vestido ñandú',
      productSlug: 'vestido',
      price: 1500,
      selectedSize: 'M',
    });
    expect(openExternalUrl.mock.calls[0][0]).toContain('https://wa.me/18295551234?');
    expect(sentText()).toContain('Vestido ñandú');
    expect(sentText()).toContain('*Talla:* M');
    expect(sentText()).toContain('RD$ 1,500');
    expect(sentText()).toContain('https://tienda.do/catalogo/vestido');
  });
  it('should use the configured deposit in Shein orders', () => {
    service.openSheinOrder({ items: [{ link: 'SW123', size: 'S' }] });
    expect(sentText()).toContain('40%');
  });

  it('should show the quantity only when more than one is ordered', () => {
    service.openSheinOrder({
      items: [
        { link: 'SW1', size: 'S', quantity: 1 },
        { link: 'SW2', size: 'M', quantity: 3 },
      ],
    });
    expect(sentText()).toContain('Artículos (4)');
    expect(sentText()).toContain('2. Talla: *M* · Cantidad: *3*');
    expect(sentText()).not.toContain('Cantidad: *1*');
  });
  it('should omit the size line when there is no size', () => {
    service.openStockOrder({ productName: 'Colonia', productSlug: 'colonia', price: 900 });
    expect(sentText()).not.toContain('Talla');
  });
  it.each(['', '123', 'abc'])('should warn instead of opening a broken link with "%s"', (raw) => {
    number.set(raw);
    expect(service.openGeneralInquiry()).toEqual({ ok: false, reason: 'MISSING_NUMBER' });
    expect(openExternalUrl).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(1);
  });
  it('should report the server environment without opening anything', () => {
    openExternalUrl.mockReturnValue(false);
    expect(service.openGeneralInquiry()).toEqual({ ok: false, reason: 'SSR_ENVIRONMENT' });
  });
});
