import { buildSitemap, collectPaths, getSitemapPaths } from './sitemap';

describe('sitemap', () => {
  const fetchMock = vi.fn();
  const json = (body: unknown, ok = true) => ({
    ok,
    status: ok ? 200 : 500,
    json: async () => body,
  });

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('should include every page of products', async () => {
    fetchMock
      .mockResolvedValueOnce(json([{ slug: 'vestidos' }]))
      .mockResolvedValueOnce(json({ items: [{ slug: 'a' }], totalPages: 2 }))
      .mockResolvedValueOnce(json({ items: [{ slug: 'b' }], totalPages: 2 }));
    const paths = await collectPaths('https://api.test');
    expect(paths).toContain('/catalogo?categoria=vestidos');
    expect(paths).toContain('/catalogo/a');
    expect(paths).toContain('/catalogo/b');
  });
  it('should list only fixed pages without API', async () => {
    expect(await collectPaths(null)).toEqual(['/', '/catalogo', '/pedidos-shein']);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('should escape XML characters', () => {
    expect(buildSitemap('https://t.do', ['/x?a=1&b=<2>'])).toContain('/x?a=1&#38;b=&#60;2&#62;');
  });
  it('should fall back to fixed pages when the API fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    fetchMock.mockResolvedValue(json(null, false));
    expect(await getSitemapPaths('https://api.test')).toEqual(['/', '/catalogo', '/pedidos-shein']);
  });
});
