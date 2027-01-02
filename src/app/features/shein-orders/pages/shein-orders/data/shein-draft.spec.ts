import {
  MAX_QUANTITY,
  clampQuantity,
  findLinks,
  parseDraft,
  parseEntry,
  toHttpUrl,
} from './shein-draft';

describe('parseDraft', () => {
  const item = { id: '1', link: 'SW1', size: 'S', quantity: 2 };

  it('should restore a saved order', () => {
    const draft = { items: [item], customerName: 'Ana', generalNotes: 'Retiro' };
    expect(parseDraft(JSON.stringify(draft))).toEqual(draft);
  });
  it('should fill missing texts with empty strings', () => {
    expect(parseDraft('{"items":[]}')).toEqual({ items: [], customerName: '', generalNotes: '' });
  });

  it.each([null, '', '{roto', 'null', '5'])('should ignore unreadable data: %s', (raw) => {
    expect(parseDraft(raw)).toBeNull();
  });
  it('should drop damaged items and keep the good ones', () => {
    const raw = JSON.stringify({ items: [null, 3, { id: '2' }, item] });
    expect(parseDraft(raw)?.items).toEqual([item]);
  });
  it('should read a list saved before quantities existed', () => {
    const raw = JSON.stringify({ items: [{ id: '1', link: 'SW1', size: 'S' }] });
    expect(parseDraft(raw)?.items[0].quantity).toBe(1);
  });
});

describe('clampQuantity', () => {
  it.each([
    [0, 1],
    [-4, 1],
    [1.5, 1],
    ['3', 1],
    [NaN, 1],
    [999, MAX_QUANTITY],
  ])('should turn %s into %s', (value, expected) => expect(clampQuantity(value)).toBe(expected));
});

describe('findLinks', () => {
  it('should keep only the link from the text Shein copies', () => {
    expect(findLinks('Mira esto en SHEIN https://shein.top/abc, ahora')).toEqual([
      'https://shein.top/abc',
    ]);
  });
  it('should find several links at once', () => {
    expect(findLinks('https://shein.top/a\nhttps://shein.top/b')).toHaveLength(2);
  });

  it('should not repeat a link', () => {
    expect(findLinks('https://shein.top/a https://shein.top/a')).toHaveLength(1);
  });
  it.each(['', '   ', 'mi clave secreta', 'javascript:alert(1)'])(
    'should find nothing in "%s"',
    (raw) => expect(findLinks(raw)).toEqual([]),
  );
});

describe('parseEntry', () => {
  it('should accept a plain code', () => {
    expect(parseEntry(' SW2301 ')).toEqual(['SW2301']);
  });
  it('should ignore blank input', () => {
    expect(parseEntry('   ')).toEqual([]);
  });
});

describe('toHttpUrl', () => {
  it.each(['javascript:alert(1)', 'data:text/html,x', 'SW2301', ''])(
    'should not build a link for "%s"',
    (link) => expect(toHttpUrl(link)).toBeNull(),
  );
});
