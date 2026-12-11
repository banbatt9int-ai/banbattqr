import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');

  let parsedJsonConfig: Record<string, string> = {};
  const rawJson = env.VITE_FIREBASE_CONFIG || env.FIREBASE_CONFIG;
  if (rawJson) {
    try {
      parsedJsonConfig = JSON.parse(rawJson);
    } catch {
      parsedJsonConfig = {};
    }
  }

  const cfFirebaseConfig = {
    apiKey: env.VITE_FIREBASE_API_KEY || env.FIREBASE_API_KEY || parsedJsonConfig.apiKey || 'PASTE_HERE',
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || env.FIREBASE_AUTH_DOMAIN || parsedJsonConfig.authDomain || 'PASTE_HERE',
    projectId: env.VITE_FIREBASE_PROJECT_ID || env.FIREBASE_PROJECT_ID || parsedJsonConfig.projectId || 'PASTE_HERE',
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || env.FIREBASE_STORAGE_BUCKET || parsedJsonConfig.storageBucket || 'PASTE_HERE',
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || env.FIREBASE_MESSAGING_SENDER_ID || parsedJsonConfig.messagingSenderId || 'PASTE_HERE',
    appId: env.VITE_FIREBASE_APP_ID || env.FIREBASE_APP_ID || parsedJsonConfig.appId || 'PASTE_HERE',
  };

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inject-cloudflare-firebase-env',
        transformIndexHtml(html: string): string {
          if (!cfFirebaseConfig.apiKey || cfFirebaseConfig.apiKey === 'PASTE_HERE') {
            return html;
          }
          const safeScript = `<script>window.__BANBATT_FIREBASE_CONFIG__ = ${JSON.stringify(cfFirebaseConfig)};</script>`;
          return html.replace('</head>', `  ${safeScript}\n  </head>`);
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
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
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          wall: path.resolve(__dirname, 'wall.html'),
          admin: path.resolve(__dirname, 'admin.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
