import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** Вставляет скрипт Umami в index.html при сборке; без ID сайта не делает ничего. */
function umami(websiteId: string): Plugin {
  return {
    name: 'umami-script',
    transformIndexHtml() {
      if (!websiteId) return [];
      return [
        {
          tag: 'script',
          attrs: {
            defer: true,
            src: 'https://cloud.umami.is/script.js',
            'data-website-id': websiteId,
            'data-domains': 'tax.nepom.net',
          },
          injectTo: 'head',
        },
      ];
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');

  return {
    plugins: [react(), tailwindcss(), umami((env.VITE_UMAMI_WEBSITE_ID ?? '').trim())],
    resolve: {
      alias: {
        '@': '/src',
      },
    },
  };
});
