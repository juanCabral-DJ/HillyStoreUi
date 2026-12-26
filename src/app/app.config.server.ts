import { HttpBackend } from '@angular/common/http';
import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { API_ORIGIN } from '../server/env';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { API_REACHABLE } from './core/api/api.tokens';
import { SERVER_API_ORIGIN, ServerApiBackend } from './core/api/server-api.backend';
import { environment } from '../environments/environment';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    { provide: SERVER_API_ORIGIN, useValue: API_ORIGIN },
    // Con URL relativa el servidor solo puede consultar la API si conoce su origen
    {
      provide: API_REACHABLE,
      useValue: API_ORIGIN !== null || !environment.apiUrl.startsWith('/'),
    },
    { provide: HttpBackend, useClass: ServerApiBackend },
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
