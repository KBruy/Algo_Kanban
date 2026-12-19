import { fileURLToPath } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// .env leży w katalogu głównym repo, wspólny z backendem
const ENV_DIR = fileURLToPath(new URL('..', import.meta.url));

export default defineConfig(({ mode }) => {
  // BACKEND_URL jest tylko dla proxy, nie trafia do kodu w przeglądarce
  const env = loadEnv(mode, ENV_DIR, 'BACKEND_');
  const target = env.BACKEND_URL || 'http://127.0.0.1:8000';

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      port: 5173,
      strictPort: true, // link w mailu z resetem hasła (FRONTEND_URL) prowadzi na ten port
      proxy: {
        // /api/cards/1 -> /cards/1; prefiks oddziela API od adresów stron
        '/api': { target, rewrite: (path) => path.replace(/^\/api/, '') },
        // avatary i zdjęcia z kart
        '/uploads': target,
      },
    },
  };
});
