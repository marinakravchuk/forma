import { defineConfig } from 'vite';
import { createApiHandler } from '../backend/api.ts';

export default defineConfig({
  preview: { host: '127.0.0.1', strictPort: true },
  plugins: [{
    name: 'forma-preview-api',
    configurePreviewServer(server) {
      const api = createApiHandler();
      server.middlewares.use((request, response, next) => {
        if (!request.url?.startsWith('/api/')) return next();
        void api.handle(request, response);
      });
      server.httpServer.once('close', api.close);
    },
  }],
});
