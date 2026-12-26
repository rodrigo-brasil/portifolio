import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SITE_URL, meta, renderHead } from '../../src/seo/head.js';
import { links } from '../../src/content/links.js';

const all = (text, pattern) => [...text.matchAll(pattern)].map((match) => match[1]);
const alternates = (text) =>
  Object.fromEntries(
    [...text.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(([, lang, href]) => [lang, href]),
  );

const expectedAlternates = {
  en: `${SITE_URL}/`,
  'pt-BR': `${SITE_URL}/pt/`,
  'x-default': `${SITE_URL}/`,
};

for (const lang of ['en', 'pt']) {
  const { path, title, description, ogImage } = meta[lang];
  const head = renderHead(lang);

  test(`${lang}: title and description fit in a search result`, () => {
    assert.ok(title.length <= 60, `title has ${title.length} characters`);
    assert.ok(
      description.length >= 110 && description.length <= 155,
      `description has ${description.length} characters`,
    );
  });

  test(`${lang}: one title, one description and a canonical that points to the page itself`, () => {
    assert.deepEqual(all(head, /<title>([^<]*)<\/title>/g), [title]);
    assert.equal(all(head, /(name="description")/g).length, 1);
    assert.deepEqual(all(head, /rel="canonical" href="([^"]+)"/g), [SITE_URL + path]);
    assert.deepEqual(alternates(head), expectedAlternates);
  });

  test(`${lang}: the social image exists and is 1200x630`, () => {
    const png = readFileSync(new URL(`../../public${ogImage}`, import.meta.url));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
    assert.ok(head.includes(`property="og:image" content="${SITE_URL}${ogImage}"`));
  });

  test(`${lang}: structured data is valid JSON and matches the site links`, () => {
    const [json] = all(head, /<script type="application\/ld\+json">(.*?)<\/script>/gs);
    const graph = JSON.parse(json)['@graph'];
    assert.deepEqual(graph.map((node) => node['@type']), ['WebSite', 'ProfilePage', 'Person']);
    const person = graph[2];
    assert.equal(person.email, `mailto:${links.email}`);
    assert.deepEqual(person.sameAs, [links.github, links.linkedin]);
    assert.equal(person.worksFor.url, links.donorElevate);
  });
}

test('the sitemap lists both pages with the same alternates as the head', () => {
  const sitemap = readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8');
  assert.deepEqual(all(sitemap, /<loc>([^<]+)<\/loc>/g), [`${SITE_URL}/`, `${SITE_URL}/pt/`]);
  for (const entry of all(sitemap, /<url>(.*?)<\/url>/gs)) {
    assert.deepEqual(alternates(entry), expectedAlternates);
  }
});
