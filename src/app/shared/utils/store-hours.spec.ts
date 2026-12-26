import { formatHour, getStoreStatus } from './store-hours';

// Santo Domingo es UTC-4 todo el año. 2026-12-23 es miércoles.
const at = (time: string, day = 23) => new Date(`2026-12-${day}T${time}:00-04:00`);

describe('getStoreStatus', () => {
  it('should be open within hours', () => {
    expect(getStoreStatus('09:00', '17:00', at('12:00'))).toEqual({
      isOpen: true,
      label: 'Abierto ahora',
      sub: 'Cierra hoy a las 5:00 p.m.',
    });
  });
  it('should follow the hours configured in the panel', () => {
    expect(getStoreStatus('08:30', '20:00', at('19:59')).isOpen).toBe(true);
  });

  it('should open exactly at opening time and close exactly at closing time', () => {
    expect(getStoreStatus('09:30', '17:00', at('09:29')).isOpen).toBe(false);
    expect(getStoreStatus('09:30', '17:00', at('09:30')).isOpen).toBe(true);
    expect(getStoreStatus('09:30', '17:00', at('17:00')).isOpen).toBe(false);
  });
  it('should be closed on Sundays even within hours', () => {
    expect(getStoreStatus('09:00', '17:00', at('12:00', 27)).label).toBe('Cerrado los domingos');
  });
  it('should treat midnight as hour 0', () => {
    expect(getStoreStatus('09:00', '17:00', at('00:05')).isOpen).toBe(false);
  });
  it.each(['', '25:00', '9', 'abc'])('should not claim to be open with invalid hours "%s"', (h) => {
    expect(getStoreStatus(h, '17:00', at('12:00')).isOpen).toBe(false);
  });
});

describe('formatHour', () => {
  it('should format noon and midnight in 12-hour style', () => {
    expect(formatHour('12:00')).toBe('12:00 p.m.');
    expect(formatHour('00:15')).toBe('12:15 a.m.');
  });
  it('should return invalid text unchanged', () => {
    expect(formatHour('99:99')).toBe('99:99');
  });
});
