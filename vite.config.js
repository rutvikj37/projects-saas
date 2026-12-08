import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

/**
 * /admin and /lp (no trailing slash) would otherwise fall back to the main site's index.html.
 * Redirect them to /admin/ and /lp/ in dev and preview (nginx does the same in production).
 */
function trailingSlashRedirect() {
  const sections = ['/admin', '/lp', '/thank-you'];
  const middleware = (req, res, next) => {
    const [pathname, query] = (req.url || '').split('?');
    if (sections.includes(pathname)) {
      res.statusCode = 301;
      res.setHeader('Location', `${pathname}/${query ? `?${query}` : ''}`);
      return res.end();
    }
    next();
  };
  return {
    name: 'trailing-slash-redirect',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    }
  };
}

export default defineConfig({
  plugins: [trailingSlashRedirect(), react()],
  build: {
    rollupOptions: {
      // Entry points: full website (/), Meta ads landing page (/lp/), leads admin panel (/admin/)
      input: {
        main: resolve(__dirname, 'index.html'),
        lp: resolve(__dirname, 'lp/index.html'),
        admin: resolve(__dirname, 'admin/index.html'),
        thankYou: resolve(__dirname, 'thank-you/index.html')
      }
    }
  },
  server: {
    proxy: {
      '/api': process.env.API_PROXY || 'http://127.0.0.1:4030'
    }
  }
});
