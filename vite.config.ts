import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

/**
 * Vercel and FastAPI rewrite /chat/query to the static chat page. Vite's
 * preview server has no such rewrite, so mirror it locally without touching
 * the dev server (dev keeps the SPA behaviour of the existing app).
 */
function previewChatQuery(req: { url?: string }): void {
  const url = req.url || '';
  const queryIndex = url.indexOf('?');
  const pathname = queryIndex === -1 ? url : url.slice(0, queryIndex);
  if (pathname === '/chat/query' || pathname === '/chat/query/') {
    req.url = `/chat/query.html${queryIndex === -1 ? '' : url.slice(queryIndex)}`;
  }
}

/**
 * Serve the widget's static build on /chat/static/ during dev and preview.
 * The widget is built separately to dist/chat/static/ and this middleware
 * makes it available on both dev (port 3000) and preview (port 4173).
 */
function chatStaticPlugin() {
  const distChatStatic = path.resolve(__dirname, 'dist/chat/static');
  let serveStatic: any;
  return {
    name: 'serve-chat-static',
    async buildStart() {
      // Load serve-static dynamically to handle ESM/CJS
      const mod = await import('serve-static');
      serveStatic = mod.default;
    },
    configureServer(server: any) {
      // Serve dist/chat/static on /chat/static/ in dev
      server.middlewares.use('/chat/static', (req: any, res: any, next: any) => {
        if (!fs.existsSync(distChatStatic) || !serveStatic) {
          next();
          return;
        }
        const staticMiddleware = serveStatic(distChatStatic, {
          fallthrough: true,
          maxAge: '0',
        });
        staticMiddleware(req, res, next);
      });
    },
    configurePreviewServer(server: any) {
      // Also serve on preview server (port 4173)
      server.middlewares.use('/chat/static', (req: any, res: any, next: any) => {
        if (!fs.existsSync(distChatStatic) || !serveStatic) {
          next();
          return;
        }
        const staticMiddleware = serveStatic(distChatStatic, {
          fallthrough: true,
          maxAge: '0',
        });
        staticMiddleware(req, res, next);
      });
      // Also keep the /chat/query rewrite for preview
      server.middlewares.use((req: { url?: string }, _res: any, next: () => void) => {
        previewChatQuery(req);
        next();
      });
    },
  };
}

export default defineConfig(() => {
  return {
    root: path.resolve(__dirname, 'frontend'),
    envDir: __dirname,
    plugins: [
      react(),
      tailwindcss(),
      chatStaticPlugin(),
      // Copies frontend/src/assets into dist/src/assets so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'frontend/src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    build: {
      outDir: path.resolve(__dirname, 'dist'),
      emptyOutDir: true,
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'frontend'),
      },
    },
    server: {
      allowedHosts: ['jalguru.superweld.in'],
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: {
        '/api': {
          target: process.env.VITE_API_TARGET || 'http://127.0.0.1:8000',
          changeOrigin: true,
        },
      },
    },
  };
});
