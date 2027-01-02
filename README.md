# HillyStoreUI

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.7.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

La API se espera en `http://localhost:5000` durante el desarrollo.

## Producción

```bash
npm ci
npm run build
node dist/HillyStoreUI/server/server.mjs
```

El servidor de Node entrega la tienda y reenvía `/api` y `/uploads` al backend, así que el navegador
solo habla con un dominio. Se configura con variables de entorno:

| Variable        | Obligatoria | Uso                                                                                        |
| --------------- | ----------- | ------------------------------------------------------------------------------------------ |
| `API_URL`       | Sí          | Dirección del backend, por ejemplo `https://mi-api.onrender.com`. Sin ella no hay catálogo |
| `SITE_URL`      | Recomendada | Dirección pública de la tienda; se usa en `robots.txt` y `sitemap.xml`                     |
| `ALLOWED_HOSTS` | Según host  | Dominios propios permitidos, separados por comas                                           |
| `NODE_ENV`      | Recomendada | `production` (Render ya la pone)                                                           |
| `PORT`          | No          | Puerto del servidor (4000 si no se indica)                                                 |

Son variables de ejecución: al cambiarlas basta con reiniciar, no hay que recompilar.

## Estructura del código

Cada página separa lo que **decide** de lo que se **ve**:

```
pages/<página>/
  <página>.component.ts   Smart: inyecta servicios y conecta los datos con las piezas visuales
  data/                   Stores (estado y llamadas a la API) y reglas puras (validar, convertir)
  ui/                     Dumb: reciben datos con input() y avisan con output(); sin servicios
```

- El inicio (`features/home`) y los marcos (`layout`) siguen la misma división.
- Lo que comparten las páginas del panel está en `features/admin/` (`ui/`, `data/`, `styles/`).
- Lo que comparten la tienda y el panel está en `shared/ui`.
- Los componentes de `ui/` usan `ChangeDetectionStrategy.OnPush`.
- El store de una página va en sus `providers`: se crea al entrar y se descarta al salir.

## Diseño

- Los colores y las letras están en `src/styles.scss` (variables `--hs-*`) y `core/theme/hilly.preset.ts`.
  Los componentes usan esas variables y no escriben colores propios: así el modo oscuro sale solo.
- El rosa del logo (`--hs-pink`) lleva siempre texto negro encima (`--hs-on-pink`).
- El logo es `public/images/logo.svg` y se pone con `<hs-logo />`.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
