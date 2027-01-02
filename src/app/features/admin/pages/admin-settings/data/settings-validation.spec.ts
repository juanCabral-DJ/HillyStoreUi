import { StoreSettingsDto } from '../../../../../shared/contracts';
import { validateSettings } from './settings-validation';

describe('validateSettings', () => {
  const valid: StoreSettingsDto = {
    whatsAppNumber: '8295551234',
    address: 'Calle 1, Baní',
    opensAt: '09:00',
    closesAt: '17:00',
    instagramUrl: 'https://instagram.com/x',
    facebookUrl: null,
    tikTokUrl: null,
    depositPercentage: 50,
    sheinMinDays: 15,
    sheinMaxDays: 20,
  };

  it('should accept valid settings', () => {
    expect(validateSettings(valid)).toBeNull();
  });
  it('should accept optional networks when they are https', () => {
    expect(validateSettings({ ...valid, tikTokUrl: 'https://tiktok.com/@x' })).toBeNull();
  });

  it.each<[string, Partial<StoreSettingsDto>]>([
    ['short phone', { whatsAppNumber: '829555' }],
    ['empty address', { address: '' }],
    ['closing before opening', { opensAt: '18:00' }],
    ['same hour', { opensAt: '17:00' }],
    ['deposit under 10', { depositPercentage: 9 }],
    ['deposit over 100', { depositPercentage: 101 }],
    ['deposit missing', { depositPercentage: null as unknown as number }],
    ['max days under min', { sheinMaxDays: 14 }],
    ['zero days', { sheinMinDays: 0 }],
    ['empty instagram', { instagramUrl: '' }],
    ['http facebook', { facebookUrl: 'http://facebook.com/x' }],
    ['script link', { tikTokUrl: 'javascript:alert(1)' }],
  ])('should reject %s', (_name, change) => {
    expect(validateSettings({ ...valid, ...change })).not.toBeNull();
  });
});
