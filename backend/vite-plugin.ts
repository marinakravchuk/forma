import type { Plugin } from 'vite';
import { createApiHandler } from './api.ts';

export function formaApi(): Plugin {
  return {
    name: 'forma-api',
    configureServer(server) {
      const api = createApiHandler();
      server.middlewares.use((request, response, next) => {
        if (!request.url?.startsWith('/api/')) return next();
        void api.handle(request, response);
      });
      server.httpServer?.once('close', api.close);
    },
  };
}
