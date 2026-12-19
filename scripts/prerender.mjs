// Вставляет готовую разметку страницы в dist/index.html, чтобы текст был
// виден поисковикам без выполнения JS. В браузере React рисует поверх.
// Запускается один раз после `vite build`; ничего не перезапускает.
import { readFile, writeFile, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { build } from 'vite';

const root = process.cwd();
const ssrDir = path.join(root, 'dist-ssr');
const htmlPath = path.join(root, 'dist', 'index.html');
const marker = '<!--app-html-->';

await build({
  logLevel: 'warn',
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
    rollupOptions: { output: { format: 'es', entryFileNames: 'entry-server.mjs' } },
  },
});

try {
  const { render } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.mjs')).href);
  const html = await readFile(htmlPath, 'utf8');
  if (!html.includes(marker)) {
    throw new Error(`В dist/index.html нет метки ${marker}`);
  }
  await writeFile(htmlPath, html.replace(marker, () => render()));
  console.log('prerender: разметка вставлена в dist/index.html');
} finally {
  await rm(ssrDir, { recursive: true, force: true });
}
