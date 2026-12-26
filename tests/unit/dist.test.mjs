// Checks the files that go live. Run `npm run build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import en from '../../src/content/en.js';
import pt from '../../src/content/pt.js';
import { links } from '../../src/content/links.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const dist = `${root}dist/`;
assert.ok(existsSync(`${dist}index.html`), 'dist/ is missing. Run `npm run build` first.');

const filesIn = (dir) =>
  readdirSync(root + dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath}/${entry.name}`);

const escaped = (text) => text.replace(/&/g, '&amp;').replace(/'/g, '&#x27;');

for (const [content, file] of [[en, 'index.html'], [pt, 'pt/index.html']]) {
  const html = readFileSync(dist + file, 'utf8');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  const targets = [...html.matchAll(/\s(?:href|src|srcset)="([^"]+)"/gi)].flatMap(([, value]) =>
    value.split(',').map((part) => part.trim().split(' ')[0]),
  );

  test(`${file}: the text is in the HTML, in the right language`, () => {
    assert.match(html, new RegExp(`<html lang="${content.htmlLang}">`));
    assert.doesNotMatch(html, /<!--app-/);
    assert.equal(html.match(/<h1[ >]/g).length, 1);
    const expected = [
      content.hero.title,
      content.work.main.caseStudy.title,
      content.work.main.caseStudy.problem,
      content.work.main.caseStudy.flow.description,
      ...content.work.main.caseStudy.steps.flatMap(({ title, text }) => [title, text]),
      content.work.main.caseStudy.result,
      ...content.work.main.areas.flatMap(({ title, text }) => [title, text]),
      content.work.side.status,
      content.work.side.note,
      ...content.projects.items.map((item) => item.name),
      links.email,
    ];
    for (const text of expected) assert.ok(html.includes(escaped(text)), `missing: ${text}`);
  });

  test(`${file}: anchors and local files exist, and no id repeats`, () => {
    assert.equal(new Set(ids).size, ids.length);
    for (const target of targets) {
      if (target.startsWith('#')) assert.ok(ids.includes(target.slice(1)), `no ${target}`);
      if (!target.startsWith('/')) continue;
      const path = target.endsWith('/') ? `${target}index.html` : target;
      assert.ok(existsSync(dist + path), `dist${path} does not exist`);
    }
  });

  test(`${file}: the first load stays small`, () => {
    const size = (pattern) =>
      targets
        .filter((target) => target.startsWith('/assets/') && pattern.test(target))
        .reduce((sum, target) => sum + gzipSync(readFileSync(dist + target)).length, 0);
    // The content file is loaded by the script, so it is not in the HTML.
    const contentFile = readdirSync(`${dist}assets`).find((name) => name.startsWith(`${content.lang}-`));
    const js = size(/\.js$/) + gzipSync(readFileSync(`${dist}assets/${contentFile}`)).length;
    assert.ok(js <= 60_000, `JavaScript is ${js} bytes with gzip`);
    assert.ok(size(/\.css$/) <= 8_000, `CSS is ${size(/\.css$/)} bytes with gzip`);
    assert.ok(size(/\.woff2$/) <= 50_000, `fonts are ${size(/\.woff2$/)} bytes`);
  });
}

// Old contact details, the old company address and the age.
const BANNED = /gmail|hotmail|98381|stakd\.app|years old|anos de idade/i;
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const ALLOWED_EMAILS = [links.email, 'name@example.com', 'nome@exemplo.com'];

test('no old contact details in the source, the CV or the build', () => {
  const files = [...filesIn('src'), ...filesIn('cv'), ...filesIn('dist'), `${root}README.md`].filter(
    (file) => /\.(js|jsx|css|html|xml|txt|svg|md)$/.test(file) && !/LICENSE|OFL/.test(file),
  );
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    assert.doesNotMatch(text, BANNED, file);
    for (const email of text.match(EMAIL) ?? []) assert.ok(ALLOWED_EMAILS.includes(email), `${email} in ${file}`);
  }
});

const hasPdfToText = !spawnSync('pdftotext', ['-v']).error;
test('the CV files have one page and only the right email', { skip: !hasPdfToText && 'pdftotext is not installed' }, () => {
  for (const file of Object.values(links.cv)) {
    const text = spawnSync('pdftotext', [`${dist}${file}`, '-'], { encoding: 'utf8' }).stdout;
    assert.equal(text.split('\f').length - 1, 1, `${file} does not have exactly one page`);
    assert.doesNotMatch(text, BANNED, file);
    assert.deepEqual(text.match(EMAIL), [links.email], file);
  }
});
