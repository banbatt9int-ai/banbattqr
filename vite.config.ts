import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const loadedEnv = loadEnv(mode, process.cwd(), '');
  const env: Record<string, string | undefined> = {...process.env, ...loadedEnv};

  let parsedJsonConfig: Record<string, string> = {};
  const rawJson =
    env.VITE_FIREBASE_CONFIG ||
    env.FIREBASE_CONFIG ||
    env.firebaseConfig ||
    env.FIREBASE_WEB_CONFIG ||
    env.NEXT_PUBLIC_FIREBASE_CONFIG ||
    env.REACT_APP_FIREBASE_CONFIG;

  if (rawJson) {
    const trimmed = rawJson.trim();
    try {
      parsedJsonConfig = JSON.parse(trimmed);
    } catch {
      // Fallback: support JS object snippet pasted from Firebase Console (e.g. { apiKey: "...", projectId: "..." })
      for (const key of [
        'apiKey',
        'authDomain',
        'projectId',
        'storageBucket',
        'messagingSenderId',
        'appId',
      ]) {
        const match = trimmed.match(new RegExp(`${key}\\s*[:=]\\s*["']([^"']+)["']`));
        if (match?.[1]) {
          parsedJsonConfig[key] = match[1].trim();
        }
      }
    }
  }

  const pick = (...keys: string[]): string | undefined => {
    for (const k of keys) {
      const val = env[k];
      if (val && val.trim() && val.trim() !== 'PASTE_HERE') {
        return val.trim();
      }
    }
    return undefined;
  };

  const cfFirebaseConfig = {
    apiKey:
      pick(
        'VITE_FIREBASE_API_KEY',
        'FIREBASE_API_KEY',
        'NEXT_PUBLIC_FIREBASE_API_KEY',
        'REACT_APP_FIREBASE_API_KEY',
        'apiKey',
        'API_KEY',
      ) ||
      parsedJsonConfig.apiKey ||
      'PASTE_HERE',
    authDomain:
      pick(
        'VITE_FIREBASE_AUTH_DOMAIN',
        'FIREBASE_AUTH_DOMAIN',
        'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
        'REACT_APP_FIREBASE_AUTH_DOMAIN',
        'authDomain',
        'AUTH_DOMAIN',
      ) ||
      parsedJsonConfig.authDomain ||
      'PASTE_HERE',
    projectId:
      pick(
        'VITE_FIREBASE_PROJECT_ID',
        'FIREBASE_PROJECT_ID',
        'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
        'REACT_APP_FIREBASE_PROJECT_ID',
        'projectId',
        'PROJECT_ID',
      ) ||
      parsedJsonConfig.projectId ||
      'PASTE_HERE',
    storageBucket:
      pick(
        'VITE_FIREBASE_STORAGE_BUCKET',
        'FIREBASE_STORAGE_BUCKET',
        'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
        'REACT_APP_FIREBASE_STORAGE_BUCKET',
        'storageBucket',
        'STORAGE_BUCKET',
      ) ||
      parsedJsonConfig.storageBucket ||
      'PASTE_HERE',
    messagingSenderId:
      pick(
        'VITE_FIREBASE_MESSAGING_SENDER_ID',
        'FIREBASE_MESSAGING_SENDER_ID',
        'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
        'REACT_APP_FIREBASE_MESSAGING_SENDER_ID',
        'messagingSenderId',
        'MESSAGING_SENDER_ID',
      ) ||
      parsedJsonConfig.messagingSenderId ||
      'PASTE_HERE',
    appId:
      pick(
        'VITE_FIREBASE_APP_ID',
        'FIREBASE_APP_ID',
        'NEXT_PUBLIC_FIREBASE_APP_ID',
        'REACT_APP_FIREBASE_APP_ID',
        'appId',
        'APP_ID',
      ) ||
      parsedJsonConfig.appId ||
      'PASTE_HERE',
  };

  const cfCloudinaryConfig = {
    cloudName:
      pick(
        'CLOUDINARY_CLOUD_NAME',
        'VITE_CLOUDINARY_CLOUD_NAME',
        'NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME',
      ) || '',
    uploadPreset:
      pick(
        'VITE_CLOUDINARY_UPLOAD_PRESET',
        'CLOUDINARY_UPLOAD_PRESET',
        'NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET',
      ) || '',
  };

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inject-cloudflare-firebase-env',
        transformIndexHtml(html: string): string {
          const scripts: string[] = [];
          if (cfFirebaseConfig.apiKey && cfFirebaseConfig.apiKey !== 'PASTE_HERE') {
            scripts.push(
              `<script>window.__BANBATT_FIREBASE_CONFIG__ = ${JSON.stringify(cfFirebaseConfig)};</script>`,
            );
          }
          if (cfCloudinaryConfig.cloudName || cfCloudinaryConfig.uploadPreset) {
            scripts.push(
              `<script>window.__BANBATT_CLOUDINARY_CONFIG__ = ${JSON.stringify(cfCloudinaryConfig)};</script>`,
            );
          }
          if (scripts.length === 0) {
            return html;
          }
          return html.replace('</head>', `  ${scripts.join('\n  ')}\n  </head>`);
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
