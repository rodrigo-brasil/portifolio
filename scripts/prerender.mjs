// Last step of `npm run build`: writes one static HTML page per language.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const serverDir = new URL('node_modules/.prerender/', root);

const { render } = await import(new URL('entry-server.js', serverDir));
const template = await readFile(new URL('dist/index.html', root), 'utf8');

const pages = [
  { lang: 'en', htmlLang: 'en', file: 'dist/index.html' },
  { lang: 'pt', htmlLang: 'pt-BR', file: 'dist/pt/index.html' },
];

for (const { lang, htmlLang, file } of pages) {
  const { html, head } = render(lang);
  // Function replacements, so a "$" in the text is never read as a pattern.
  const page = template
    .replace('<html lang="en">', () => `<html lang="${htmlLang}">`)
    .replace('<!--app-head-->', () => head)
    .replace('<!--app-html-->', () => html);

  const target = new URL(file, root);
  await mkdir(new URL('./', target), { recursive: true });
  await writeFile(target, page);
  console.log(`prerendered ${file}`);
}

await rm(serverDir, { recursive: true });
