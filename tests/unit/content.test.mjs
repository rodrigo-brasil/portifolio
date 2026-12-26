import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import en from '../../src/content/en.js';
import pt from '../../src/content/pt.js';
import { links } from '../../src/content/links.js';

// [path, value] for every string in a content file.
const flatten = (node, path = '') =>
  typeof node === 'string'
    ? [[path, node]]
    : Object.entries(node).flatMap(([key, value]) => flatten(value, path ? `${path}.${key}` : key));

// Longest text the layout was designed for, in English. Portuguese may take 20% more.
const LIMITS = {
  'header.role': 30,
  'header.nav.*.label': 12,
  'hero.title': 75,
  'hero.lead': 240,
  'hero.cvCta': 22,
  'hero.emailCta': 22,
  'hero.availability': 80,
  'hero.layers.*.title': 12,
  'hero.facts.rows.*.term': 16,
  'hero.facts.rows.*.value': 60,
  'work.main.summary': 320,
  'work.main.caseStudy.title': 50,
  'work.main.caseStudy.problem': 230,
  'work.main.caseStudy.flow.description': 230,
  'work.main.caseStudy.flow.stages.*.title': 10,
  'work.main.caseStudy.flow.retry': 20,
  'work.main.caseStudy.steps.*.title': 30,
  'work.main.caseStudy.steps.*.text': 240,
  'work.main.caseStudy.result': 140,
  'work.main.areas.*.title': 32,
  'work.main.areas.*.text': 170,
  'work.side.name': 60,
  'work.side.status': 25,
  'work.side.summary': 280,
  'work.side.points.*.title': 32,
  'work.side.points.*.text': 150,
  'work.side.note': 140,
  'background.paragraphs.*': 330,
  'background.experience.*.text': 150,
  'projects.intro': 160,
  'projects.items.*.name': 28,
  'projects.items.*.text': 150,
  'projects.items.*.imageAlt': 100,
  'contact.text': 200,
  'contact.direct.text': 80,
  'contact.direct.whatsapp': 24,
  'contact.direct.email': 20,
};

test('both languages have the same keys and list lengths', () => {
  const paths = (content) => flatten(content).map(([path]) => path);
  assert.deepEqual(paths(pt), paths(en));
});

test('ids, links and in-page anchors are the same in both languages', () => {
  const shared = (content) =>
    flatten(content).filter(
      ([path]) => /(^|\.)(id|href|\w*Url)$/.test(path) && !path.startsWith('header.langSwitch'),
    );
  assert.deepEqual(shared(pt), shared(en));
});

for (const [content, factor] of [[en, 1], [pt, 1.2]]) {
  test(`${content.lang}: no empty text and nothing over its limit`, () => {
    const used = new Set();
    for (const [path, value] of flatten(content)) {
      assert.ok(value.trim(), `${path} is empty`);
      const key = path.replace(/\.\d+(?=\.|$)/g, '.*');
      if (!(key in LIMITS)) continue;
      used.add(key);
      const max = Math.floor(LIMITS[key] * factor);
      assert.ok(value.length <= max, `${path} has ${value.length} characters, the limit is ${max}`);
    }
    assert.deepEqual(Object.keys(LIMITS).filter((key) => !used.has(key)), [], 'limits without text');
  });

  test(`${content.lang}: the CV repeats the dates, the companies and the email of the site`, () => {
    const cv = readFileSync(new URL(`../../cv/cv.${content.lang}.html`, import.meta.url), 'utf8');
    const { experience, education } = content.background;
    for (const { org, period } of experience) {
      assert.ok(cv.includes(org), `${org} is not in the CV`);
      assert.ok(cv.includes(period), `"${period}" is not in the CV`);
    }
    for (const { title, link } of education) {
      assert.ok(cv.includes(title), `${title} is not in the CV`);
      if (link) assert.ok(cv.includes(link.href), `the link of ${title} is not in the CV`);
    }
    assert.ok(cv.includes(`mailto:${links.email}`));
  });
}
