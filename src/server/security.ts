import { ErrorRequestHandler, RequestHandler } from 'express';
import { randomBytes } from 'node:crypto';

/** Valor de `ngCspNonce` en index.html: se cambia por uno aleatorio en cada respuesta. */
export const NONCE_PLACEHOLDER = 'HS_CSP_NONCE';

const ONE_YEAR_SECONDS = 31_536_000;

/** Cabeceras comunes a páginas, archivos y API. */
export const securityHeaders: RequestHandler = (req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  });
  // Solo por HTTPS: en local obligaría a usar https en localhost
  if (req.secure) {
    res.set('Strict-Transport-Security', `max-age=${ONE_YEAR_SECONDS}`);
  }
  next();
};

/**
 * Política de contenido: solo se ejecutan los scripts de la tienda. Los estilos en línea se
 * permiten porque Angular y PrimeNG los generan; las fotos pueden venir de otro dominio https.
 */
export function buildCsp(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    'frame-src https://maps.google.com https://www.google.com',
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}

/** Pone un nonce nuevo y la política a las páginas HTML; lo demás pasa sin cambios. */
export async function withCsp(response: Response): Promise<Response> {
  if (!response.body || !response.headers.get('content-type')?.includes('text/html')) {
    return response;
  }

  const nonce = randomBytes(16).toString('base64');
  const html = (await response.text()).replaceAll(NONCE_PLACEHOLDER, nonce);
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.set('Content-Security-Policy', buildCsp(nonce));
  headers.set('Cache-Control', 'private, no-cache'); // un nonce guardado y compartido no protege
  return new Response(html, { status: response.status, statusText: response.statusText, headers });
}

/** Igual que Angular con las páginas: solo dominios conocidos, con o sin puerto. */
export function isAllowedHost(host: string | undefined, allowed: readonly string[]): boolean {
  if (!host) return false;
  return allowed.includes(host) || allowed.includes(host.replace(/:\d+$/, ''));
}

/** Último eslabón: registra el fallo y responde sin mostrar rutas ni código del servidor. */
export const safeErrorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  const badUrl = error instanceof URIError;
  if (!badUrl) console.error('Error al atender la petición:', error);
  if (res.headersSent) {
    next(error); // la respuesta ya empezó: Express cierra la conexión
    return;
  }
  res
    .status(badUrl ? 400 : 500)
    .type('text/plain; charset=utf-8')
    .send(badUrl ? 'Dirección no válida.' : 'Algo salió mal. Inténtalo de nuevo en unos minutos.');
};
