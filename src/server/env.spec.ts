import { parseApiOrigin, parseList } from './env';

describe('parseApiOrigin', () => {
  it('should keep the origin', () => {
    expect(parseApiOrigin('https://api.test')).toBe('https://api.test');
  });
  it('should ignore a trailing /api', () => {
    expect(parseApiOrigin(' https://api.test:5000/api/ ')).toBe('https://api.test:5000');
  });

  it.each([undefined, '', '  '])('should return null for "%s"', (raw) => {
    expect(parseApiOrigin(raw)).toBeNull();
  });
  it.each(['api.test', 'ftp://api.test', '/api'])('should reject "%s" at startup', (raw) => {
    expect(() => parseApiOrigin(raw)).toThrow(/API_URL/);
  });
});

describe('parseList', () => {
  it('should ignore blanks and empty entries', () => {
    expect(parseList(' a.do, ,b.do,')).toEqual(['a.do', 'b.do']);
    expect(parseList(undefined)).toEqual([]);
  });
});
