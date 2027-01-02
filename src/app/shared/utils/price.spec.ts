import { formatDay } from './price';

describe('formatDay', () => {
  it('should read the day as written, without moving it by time zone', () => {
    expect(formatDay('2027-01-06')).toBe('6 de enero');
  });
  it('should accept the last day of the year', () => {
    expect(formatDay('2026-12-31')).toBe('31 de diciembre');
  });

  it.each(['', 'pronto', '2027-13-40'])('should return null for "%s"', (date) => {
    expect(formatDay(date)).toBeNull();
  });
});
