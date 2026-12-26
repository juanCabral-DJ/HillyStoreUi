/**
 * Variables de entorno del servidor Node (SSR + proxy).
 * - API_URL: origen del backend .NET, p. ej. https://hillystore-api.onrender.com (con o sin /api).
 * - SITE_URL: dominio público de la tienda; si falta se usa el host de cada petición.
 * - ALLOWED_HOSTS: dominios adicionales separados por coma.
 */
export function parseApiOrigin(raw: string | undefined): string | null {
  const value = raw?.trim();
  if (!value) return null;
  const url = URL.canParse(value) ? new URL(value) : null;
  if (!url || !/^https?:$/.test(url.protocol)) {
    throw new Error(`API_URL no es una URL http(s) válida: "${value}"`);
  }
  return url.origin;
}

export function parseList(raw: string | undefined): string[] {
  return (raw ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export const API_ORIGIN = parseApiOrigin(process.env['API_URL']);
