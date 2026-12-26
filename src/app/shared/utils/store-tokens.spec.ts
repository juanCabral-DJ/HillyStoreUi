import { fillStoreTokens } from './store-tokens';

describe('fillStoreTokens', () => {
  const tokens = { anticipo: '40%', dias: '15 a 20 días' };

  it('should use the values from settings', () => {
    expect(fillStoreTokens('Abonas el {anticipo} y llega en {dias}.', tokens)).toBe(
      'Abonas el 40% y llega en 15 a 20 días.',
    );
  });
  it('should leave a normal text as is', () => {
    expect(fillStoreTokens('Abonas el 50%.', tokens)).toBe('Abonas el 50%.');
  });

  it('should accept repeated tokens, capitals and accents', () => {
    expect(fillStoreTokens('{Anticipo} {anticipo} {días}', tokens)).toBe('40% 40% 15 a 20 días');
  });
  it.each(['', '{}', '{otro}', '{anticipo', 'anticipo}'])('should not touch "%s"', (text) => {
    expect(fillStoreTokens(text, tokens)).toBe(text);
  });
});
