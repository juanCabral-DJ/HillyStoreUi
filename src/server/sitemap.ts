const STATIC_PATHS = ['/', '/catalogo', '/pedidos-shein'];
const PAGE_SIZE = 48; // máximo permitido por la API
const MAX_PAGES = 100;
const CACHE_MS = 60 * 60 * 1000;
const TIMEOUT_MS = 8000;

interface SlugItem {
  slug: string;
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${url} respondió ${res.status}`);
  return (await res.json()) as T;
}

/** Rutas públicas: fijas, por categoría y por prenda. Lanza si la API falla. */
export async function collectPaths(apiOrigin: string | null): Promise<string[]> {
  if (!apiOrigin) return STATIC_PATHS;

  const categories = await getJson<SlugItem[]>(`${apiOrigin}/api/categories`);
  const paths = [
    ...STATIC_PATHS,
    ...categories.map((c) => `/catalogo?categoria=${encodeURIComponent(c.slug)}`),
  ];

  let totalPages = 1;
  for (let page = 1; page <= Math.min(totalPages, MAX_PAGES); page++) {
    const res = await getJson<{ items: SlugItem[]; totalPages: number }>(
      `${apiOrigin}/api/products?page=${page}&pageSize=${PAGE_SIZE}`,
    );
    totalPages = res.totalPages;
    paths.push(...res.items.map((p) => `/catalogo/${encodeURIComponent(p.slug)}`));
  }
  return paths;
}

const escapeXml = (value: string) =>
  value.replace(/[<>&'"]/g, (char) => `&#${char.charCodeAt(0)};`);

export function buildSitemap(siteUrl: string, paths: string[]): string {
  const urls = paths.map((path) => `  <url><loc>${escapeXml(siteUrl + path)}</loc></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
  ].join('\n');
}

let cached: { paths: string[]; expires: number } | null = null;

/** Rutas con caché de una hora; si la API falla sirve lo último conocido o las rutas fijas. */
export async function getSitemapPaths(apiOrigin: string | null): Promise<string[]> {
  if (cached && cached.expires > Date.now()) return cached.paths;
  try {
    cached = { paths: await collectPaths(apiOrigin), expires: Date.now() + CACHE_MS };
    return cached.paths;
  } catch (error) {
    console.error('No se pudo actualizar el sitemap:', error);
    return cached?.paths ?? STATIC_PATHS;
  }
}
