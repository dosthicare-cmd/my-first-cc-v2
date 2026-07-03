import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { createApiMiddleware } from './server/apiMiddleware.js';

function apiPlugin() {
  const middleware = createApiMiddleware();
  return {
    name: 'qingxin-v2-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith('/api/')) {
          return middleware(req, res, next);
        }
        next();
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  Object.assign(process.env, env);

  return {
    plugins: [react(), apiPlugin()],
    server: {
      port: 5175,
      host: true,
    },
  };
});
