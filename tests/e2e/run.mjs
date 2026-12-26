// Browser tests on a production build.
// Every request that leaves localhost is blocked and fails the test.
import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import en from '../../src/content/en.js';
import pt from '../../src/content/pt.js';
import { links } from '../../src/content/links.js';

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  console.error(
    'The browser tests need Playwright. Install it with `npm i -g playwright` and\n' +
      '`npx playwright install chromium`, then set NODE_PATH to the output of `npm root -g`.',
  );
  process.exit(1);
}

const root = fileURLToPath(new URL('../../', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'portfolio-e2e-'));

// Builds a copy, so dist/ is left alone.
function build(name) {
  const dir = join(temp, name);
  for (const path of ['src', 'public', 'scripts', 'index.html', 'package.json', 'vite.config.js']) {
    cpSync(join(root, path), join(dir, path), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'));
  const result = spawnSync('npm', ['run', 'build'], {
    cwd: dir,
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });
  assert.equal(result.status, 0, `the build failed\n${result.stdout}${result.stderr}`);
  return join(dir, 'dist');
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

// Answers like Vercel: /pt and /pt/ give the same page, unknown paths give 404.html.
async function serve(dist) {
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    const file = extname(pathname) ? pathname : `${pathname}/index.html`;
    const send = (status, name, body) =>
      response.writeHead(status, { 'content-type': TYPES[extname(name)] ?? 'application/octet-stream' }).end(body);
    try {
      send(200, file, await readFile(join(dist, file)));
    } catch {
      send(404, '404.html', await readFile(join(dist, '404.html')));
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  servers.push(server);
  return `http://127.0.0.1:${server.address().port}`;
}

const servers = [];
const site = await serve(build('site'));
const browser = await chromium.launch();

after(async () => {
  await browser.close();
  servers.forEach((server) => server.close());
  rmSync(temp, { recursive: true, force: true });
});

// Runs `check` on a fresh page, then fails if the page logged an error or called another host.
async function withPage({ path = '/', origin = site, expectLog, ...options }, check) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, ...options });
  const problems = [];
  await context.route(
    (url) => url.origin !== origin,
    (route) => {
      problems.push(`request to ${route.request().url()}`);
      return route.abort();
    },
  );
  const page = await context.newPage();
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type()) && !expectLog?.test(message.text())) problems.push(message.text());
  });
  try {
    await page.goto(origin + path, { waitUntil: 'networkidle' });
    await check(page);
    assert.deepEqual(problems, []);
  } finally {
    await context.close();
  }
}

const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const [content, path] of [[en, '/'], [pt, '/pt/']]) {
  describe(content.lang, { concurrency: 8 }, () => {
    test('the page works at every width, in light and dark', () =>
      Promise.all(
        ['light', 'dark'].map((colorScheme) =>
          withPage({ path, colorScheme }, async (page) => {
            assert.equal(await page.locator('html').getAttribute('lang'), content.htmlLang);
            assert.equal(await page.locator('h1').innerText(), content.hero.title);
            for (const width of [320, 390, 768, 1366, 1920]) {
              await page.setViewportSize({ width, height: 800 });
              assert.equal(await overflow(page), 0, `horizontal scroll at ${width}px`);
            }
          }),
        ),
      ));

    test('200% zoom, and text at twice the size, cause no horizontal scroll', () =>
      withPage({ path, viewport: { width: 683, height: 384 }, deviceScaleFactor: 2 }, async (page) => {
        assert.equal(await overflow(page), 0, 'page zoom');
        await page.addStyleTag({ content: 'html { font-size: 200% }' });
        assert.equal(await overflow(page), 0, 'text size');
      }));

    test('reduced motion: nothing moves', () =>
      withPage({ path, reducedMotion: 'reduce' }, async (page) => {
        assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
      }));

    test('motion: the first screen settles, and every surface ends visible and in place', () =>
      withPage({ path }, async (page) => {
        const still = await page.evaluate(async () => {
          const timed = document.getAnimations().filter((animation) => animation.timeline === document.timeline);
          await Promise.all(timed.map((animation) => animation.finished));
          scrollTo(0, document.documentElement.scrollHeight);
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          return [...document.querySelectorAll('.layer > *, .side__body, .skills > div, .photo, .contact__direct')]
            .map((element) => getComputedStyle(element))
            .every(({ opacity, translate }) => opacity === '1' && ['none', '0px'].includes(translate));
        });
        assert.ok(still);
      }));

    test('case diagram: has a text version, plays once when seen, and is still with reduced motion', async () => {
      for (const reducedMotion of ['no-preference', 'reduce']) {
        await withPage({ path, reducedMotion }, async (page) => {
          const { flow } = content.work.main.caseStudy;
          const diagram = page.getByRole('img', { name: flow.description });
          await diagram.scrollIntoViewIfNeeded();
          await diagram.evaluate((element) => element.scrollIntoView({ block: 'center' }));
          await page.waitForSelector('.flow--play');
          const result = await diagram.evaluate(async (element) => {
            const animations = element.getAnimations({ subtree: true });
            const once = animations.every((animation) => animation.effect.getTiming().iterations === 1);
            animations.forEach((animation) => animation.finish());
            const hidden = [...element.querySelectorAll('.flow__message')].every(
              (message) => getComputedStyle(message).opacity === '0',
            );
            return { count: animations.length, once, hidden };
          });
          assert.deepEqual(result, { count: reducedMotion === 'reduce' ? 0 : 4, once: true, hidden: true });
        });
      }
    });

    test('the layers follow the mouse, and stay still with reduced motion', async () => {
      for (const reducedMotion of ['no-preference', 'reduce']) {
        await withPage({ path, reducedMotion }, async (page) => {
          const turn = () => page.locator('.layers__scene').evaluate((scene) => scene.style.getPropertyValue('--x'));
          await page.mouse.move(40, 300);
          await page.mouse.move(60, 320);
          await page.waitForTimeout(100);
          assert.equal((await turn()) !== '', reducedMotion !== 'reduce');
        });
      }
    });

    test('the menu goes to the sections, and the language link to the other page', () =>
      withPage({ path }, async (page) => {
        for (const { href, label } of content.header.nav) {
          await page.getByRole('navigation').getByRole('link', { name: label, exact: true }).click();
          assert.equal(new URL(page.url()).hash, href);
          const seen = await page.locator(href).evaluate((section) => {
            const { top } = section.getBoundingClientRect();
            const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 1;
            return Math.abs(top) < 2 || (atEnd && top < innerHeight);
          });
          assert.ok(seen, `${href} is not in view`);
        }
        const other = content === en ? pt : en;
        await page.getByRole('link', { name: content.header.langSwitch.label, exact: true }).click();
        assert.equal(new URL(page.url()).pathname, content.header.langSwitch.href);
        assert.equal(await page.locator('h1').innerText(), other.hero.title);
      }));

    test('without JavaScript the text and the contact links are there', () =>
      withPage({ path, javaScriptEnabled: false }, async (page) => {
        assert.equal(await page.locator('h1').innerText(), content.hero.title);
        for (const { text } of content.work.main.areas) assert.ok(await page.getByText(text).isVisible());
        assert.ok(await page.getByRole('link', { name: content.contact.direct.whatsapp }).isVisible());
      }));

    test('contact: WhatsApp and email open with the right address and text', () =>
      withPage({ path }, async (page) => {
        const { direct } = content.contact;
        const href = async (name) =>
          new URL(await page.locator('.contact__direct').getByRole('link', { name }).getAttribute('href'));
        const whatsapp = await href(direct.whatsapp);
        assert.equal(whatsapp.origin + whatsapp.pathname, `https://wa.me/${links.whatsapp}`);
        assert.equal(whatsapp.searchParams.get('text'), direct.whatsappMessage);
        const email = await href(direct.email);
        assert.equal(email.protocol + email.pathname, `mailto:${links.email}`);
        assert.equal(email.searchParams.get('subject'), direct.emailSubject);
      }));

    test('keyboard only: every control in order, always with visible focus', () =>
      withPage({ path }, async (page) => {
        const total = await page.evaluate(() => {
          window.controls = [...document.querySelectorAll('a[href]')];
          return window.controls.length;
        });
        for (let index = 0; index < total; index += 1) {
          await page.keyboard.press('Tab');
          const focus = await page.evaluate(() => {
            const element = document.activeElement;
            const box = element.getBoundingClientRect();
            return {
              index: window.controls.indexOf(element),
              outline: getComputedStyle(element).outlineStyle !== 'none',
              inView: box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth,
            };
          });
          assert.deepEqual(focus, { index, outline: true, inView: true });
        }
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => window.controls.indexOf(document.activeElement)), -1, 'focus is trapped');

        await page.getByText(content.skipLink).focus();
        await page.keyboard.press('Enter');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
      }));
  });
}

test('/pt without the slash is the Portuguese page', () =>
  withPage({ path: '/pt' }, async (page) => {
    assert.equal(await page.locator('h1').innerText(), pt.hero.title);
  }));

test('an unknown address gives the 404 page with links to both languages', () =>
  withPage({ path: '/nothing-here', expectLog: /404/ }, async (page) => {
    assert.deepEqual(
      await page.locator('a').evaluateAll((items) => items.map((item) => item.getAttribute('href'))),
      ['/', '/pt/'],
    );
  }));
