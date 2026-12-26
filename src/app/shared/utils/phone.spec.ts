import { toWhatsAppPhone } from './phone';

describe('toWhatsAppPhone', () => {
  it('should add the country code to a local number', () => {
    expect(toWhatsAppPhone('829-555-1234')).toBe('18295551234');
  });
  it('should keep a number that already has country code', () => {
    expect(toWhatsAppPhone('+1 (809) 555-1234')).toBe('18095551234');
  });

  it.each([null, undefined, '', '   ', 'sin número'])('should return null for %s', (raw) => {
    expect(toWhatsAppPhone(raw)).toBeNull();
  });
  it('should reject 9 digits', () => {
    expect(toWhatsAppPhone('809555123')).toBeNull();
  });
  it('should accept 15 digits and reject 16', () => {
    expect(toWhatsAppPhone('1'.repeat(15))).toBe('1'.repeat(15));
    expect(toWhatsAppPhone('1'.repeat(16))).toBeNull();
  });
});
