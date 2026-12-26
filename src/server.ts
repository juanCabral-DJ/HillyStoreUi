import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import compression from 'compression';
import express, { Request } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { ServerResponse } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { environment } from './environments/environment';
import { API_ORIGIN, parseList } from './server/env';
import { isAllowedHost, safeErrorHandler, securityHeaders, withCsp } from './server/security';
import { buildSitemap, getSitemapPaths } from './server/sitemap';

const serverDistFolder = dirname(fileURLToPath(import.meta.url));
const browserDistFolder = resolve(serverDistFolder, '../browser');

const BACKEND_PATHS = ['/api', '/uploads'];
/** Archivos que Angular publica con hash en el nombre: main-2NIZNNET.js, media/inter-ABCDEFGH.woff2 */
const HASHED_FILE = /-[A-Z0-9]{8}\.\w+$/;

const app = express();

// 1. Indicar a Express que confíe en el reverse proxy de Render
app.set('trust proxy', true);
app.disable('x-powered-by');
app.use(securityHeaders);
app.use(compression());

// 2. Permitir el dominio de Render y habilitar trustProxyHeaders en Angular SSR
const allowedHosts = [
  'localhost',
  'hillystoreui.onrender.com',
  ...parseList(process.env['ALLOWED_HOSTS']),
];
const angularApp = new AngularNodeAppEngine({
  allowedHosts,
  trustProxyHeaders: true,
});

/**
 * 3. API y fotos: se reenvían al backend .NET. Sin API_URL se responde un error claro
 * en lugar de redirigir al inicio.
 */
const backendUnavailable = JSON.stringify({
  status: 503,
  code: 'BACKEND_UNAVAILABLE',
  message: 'La tienda no está disponible en este momento. Inténtalo de nuevo en unos minutos.',
});

if (API_ORIGIN) {
  app.use(
    createProxyMiddleware({
      target: API_ORIGIN,
      changeOrigin: true,
      xfwd: true,
      pathFilter: BACKEND_PATHS,
      on: {
        error: (error, _req, res) => {
          console.error('Error al contactar el backend:', error.message);
          if (res instanceof ServerResponse && !res.headersSent) {
            res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8' });
          }
          res.end(backendUnavailable);
        },
      },
    }),
  );
} else {
  app.use(BACKEND_PATHS, (_req, res) => {
    res.status(503).type('json').send(backendUnavailable);
  });
}

/** 4. robots.txt y sitemap.xml */
const siteUrl = (req: Request) =>
  process.env['SITE_URL']?.replace(/\/+$/, '') || `${req.protocol}://${req.get('host')}`;

// Escriben el dominio en la respuesta: uno falso no debe acabar en ellos
app.use(['/robots.txt', '/sitemap.xml'], (req, res, next) => {
  if (process.env['SITE_URL'] || isAllowedHost(req.get('host'), allowedHosts)) next();
  else res.sendStatus(400);
});

app.get('/robots.txt', (req, res) => {
  res
    .type('text/plain')
    .send(`User-agent: *\nDisallow: /admin\n\nSitemap: ${siteUrl(req)}/sitemap.xml\n`);
});

app.get('/sitemap.xml', async (req, res) => {
  res.type('application/xml').send(buildSitemap(siteUrl(req), await getSitemapPaths(API_ORIGIN)));
});

/**
 * 5. Archivos estáticos desde /browser: un año para los que llevan hash y un día para el resto
 */
app.use(
  express.static(browserDistFolder, {
    index: false,
    redirect: false,
    setHeaders: (res, path) => {
      res.setHeader(
        'Cache-Control',
        HASHED_FILE.test(path) ? 'public, max-age=31536000, immutable' : 'public, max-age=86400',
      );
    },
  }),
);

/**
 * Maneja todas las demás peticiones con Angular SSR Engine. En desarrollo no hay política de
 * contenido: Vite usa scripts en línea y la API está en otro puerto.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then(async (response) => {
      if (!response) return next();
      const secured = environment.production ? await withCsp(response) : response;
      return writeResponseToNodeResponse(secured, res);
    })
    .catch(next);
});

app.use(safeErrorHandler);

/**
 * Inicia el servidor si es el módulo principal
 */
if (isMainModule(import.meta.url)) {
  const port = process.env['PORT'] || 4000;
  if (!API_ORIGIN) {
    console.warn('AVISO: falta API_URL. Las páginas cargarán sin productos ni ajustes.');
  }
  app.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
