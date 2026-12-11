import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

/**
 * Separate build for the embeddable JalGuru /query chat frame.
 *
 * Output (relative to dist):
 *   chat/static/js/main.js
 *   chat/static/css/main.css
 *   chat/static/assets/*      (images referenced by the form)
 *
 * Run AFTER the normal app build, because the normal build empties dist/.
 *
 * This intentionally does NOT use build.lib: Vite inlines every asset in
 * library mode, which would embed the 1.5 MB hero image as base64 in main.js.
 * A plain app build with an explicit input keeps images as separate files.
 */
export default defineConfig(() => {
  return {
    root: path.resolve(__dirname, 'frontend'),
    envDir: __dirname,
    // Emitted images resolve under the same /chat/static/ prefix as the
    // script and stylesheet, so the drop-in works on any same-origin page.
    base: '/chat/static/',
    // The main build already copies public/ into dist. Do not copy it again
    // into the widget's output directory.
    publicDir: false as const,
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.NODE_ENV': '"production"',
    },
    build: {
      outDir: path.resolve(__dirname, 'dist/chat/static'),
      // Never wipe the main app build that was written just before this one.
      emptyOutDir: false,
      cssCodeSplit: false,
      // Keep images as separate files so the JS/CSS payload stays small.
      assetsInlineLimit: 0,
      modulePreload: false,
      rolldownOptions: {
        input: path.resolve(__dirname, 'frontend/src/chat-frame/main.tsx'),
        output: {
          format: 'iife',
          name: 'JalGuruChat',
          entryFileNames: 'js/main.js',
          assetFileNames: (assetInfo) => {
            const name = assetInfo.names?.[0] ?? assetInfo.name ?? '';
            if (name.endsWith('.css')) return 'css/main.css';
            return 'assets/[name]-[hash][extname]';
          },
        },
      },
    },
  };
});
