import { readFile, writeFile } from 'node:fs/promises';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { default: App } = await server.ssrLoadModule('/src/App.tsx');
  const template = await readFile('dist/index.html', 'utf8');
  if (!template.includes('<div id="root"></div>')) throw new Error('Missing prerender mount point.');
  await writeFile('dist/index.html', template.replace('<div id="root"></div>', () => `<div id="root">${renderToString(createElement(App))}</div>`));
  console.log('Prerendered the Sanofi concept homepage.');
} finally {
  await server.close();
}
