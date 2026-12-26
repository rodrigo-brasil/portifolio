// Browser tests on a production build with dummy EmailJS values.
// Every request that leaves localhost is intercepted, so no email is ever sent.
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
const DUMMY = { VITE_APP_SERVICE: 'svc', VITE_APP_TEMPLATE_ID: 'tpl', VITE_APP_USER_ID: 'usr' };
const UNSET = { VITE_APP_SERVICE: undefined, VITE_APP_TEMPLATE_ID: undefined, VITE_APP_USER_ID: undefined };

// Builds a copy, so dist/ and .env.local are left alone.
function build(name, env) {
  const dir = join(temp, name);
  for (const path of ['src', 'public', 'scripts', 'index.html', 'package.json', 'vite.config.js']) {
    cpSync(join(root, path), join(dir, path), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'));
  const result = spawnSync('npm', ['run', 'build'], {
    cwd: dir,
    env: { ...process.env, ...env },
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
const site = await serve(build('configured', DUMMY));
const siteWithoutEnv = await serve(build('unconfigured', UNSET));
const browser = await chromium.launch();

after(async () => {
  await browser.close();
  servers.forEach((server) => server.close());
  rmSync(temp, { recursive: true, force: true });
});

// Runs `check` on a fresh page, then fails if the page logged an error or called another host.
// `emailjs` answers the form request: a status code, 'offline' or 'hang'.
async function withPage({ path = '/', origin = site, emailjs, expectLog, ...options }, check) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, ...options });
  const problems = [];
  const sent = [];
  await context.route(
    (url) => url.origin !== origin,
    async (route) => {
      const request = route.request();
      if (emailjs === undefined || request.url() !== 'https://api.emailjs.com/api/v1.0/email/send') {
        problems.push(`request to ${request.url()}`);
        return route.abort();
      }
      const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      sent.push(request.postDataJSON());
      if (emailjs === 'hang') return;
      if (emailjs === 'offline') return route.abort();
      await new Promise((resolve) => setTimeout(resolve, 200));
      return route.fulfill({ status: emailjs, headers, body: '' });
    },
  );
  const page = await context.newPage();
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type()) && !expectLog?.test(message.text())) problems.push(message.text());
  });
  try {
    await page.goto(origin + path, { waitUntil: 'networkidle' });
    await check(page, sent);
    assert.deepEqual(problems, []);
  } finally {
    await context.close();
  }
}

const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const MESSAGE = { name: 'Ana Lima', email: 'ana@studio.design', subject: 'Remote role', message: 'Hello\nthere' };
async function fillForm(page) {
  for (const [name, value] of Object.entries(MESSAGE)) await page.fill(`[name=${name}]`, value);
}

for (const [content, path] of [[en, '/'], [pt, '/pt/']]) {
  const { form } = content.contact;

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
          return [...document.querySelectorAll('.layer > *, .side__body, .skills > div, .photo, .contact__form')]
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

    test('without JavaScript the text is there and the form explains itself', () =>
      withPage({ path, javaScriptEnabled: false }, async (page) => {
        assert.equal(await page.locator('h1').innerText(), content.hero.title);
        for (const { text } of content.work.main.areas) assert.ok(await page.getByText(text).isVisible());
        // Text selectors skip <noscript>, so this one is found by tag.
        assert.equal(await page.locator('noscript p').innerText(), form.noscript);
        assert.ok(await page.getByRole('button').isDisabled());
      }));

    test('form: invalid fields are marked, described and focused, and nothing is sent', () =>
      withPage({ path, emailjs: 200 }, async (page, sent) => {
        assert.equal(await page.locator('[aria-invalid]').count(), 0);
        await page.fill('[name=name]', '   ');
        await page.fill('[name=email]', 'ana@studio');
        await page.getByRole('button').click();
        assert.equal(await page.locator('[aria-invalid=true]').count(), 4);
        assert.equal(await page.evaluate(() => document.activeElement.name), 'name');
        assert.ok(await page.getByText(form.errors.summary).isVisible());
        const description = (name) =>
          page.locator(`[name=${name}]`).evaluate(
            (field) => document.getElementById(field.getAttribute('aria-describedby')).textContent,
          );
        assert.equal(await description('name'), form.errors.required);
        assert.equal(await description('email'), form.errors.email);
        await fillForm(page);
        assert.equal(await page.locator('[aria-invalid]').count(), 0);
        assert.deepEqual(sent, []);
      }));

    test('form: success only after a 2xx answer', () =>
      withPage({ path, emailjs: 200 }, async (page, sent) => {
        await fillForm(page);
        await page.getByRole('button').click();
        assert.equal(await page.getByRole('button').innerText(), form.sending);
        assert.ok(await page.getByRole('button').isDisabled());
        assert.equal(await page.getByText(form.success).count(), 0);
        await page.getByText(form.success).waitFor();
        assert.equal(await page.inputValue('[name=message]'), '');
        assert.deepEqual(sent, [
          { service_id: 'svc', template_id: 'tpl', user_id: 'usr', template_params: MESSAGE },
        ]);
      }));

    const failures = {
      'a 400 answer': { emailjs: 400, requests: 1 },
      'no connection': { emailjs: 'offline', requests: 1 },
      'no answer in time': { emailjs: 'hang', requests: 1 },
      'missing environment variables': { origin: siteWithoutEnv, emailjs: 200, requests: 0 },
    };
    for (const [name, { requests, ...options }] of Object.entries(failures)) {
      test(`form: ${name} shows the failure and keeps the text`, () =>
        withPage({ path, expectLog: /Failed to load resource/, ...options }, async (page, sent) => {
          if (options.emailjs === 'hang') {
            // Makes the 15 s limit of the form pass in 0.3 s. Any other limit stays, and fails the test.
            await page.evaluate(() => {
              const timeout = AbortSignal.timeout.bind(AbortSignal);
              AbortSignal.timeout = (ms) => timeout(ms === 15000 ? 300 : ms);
            });
          }
          await fillForm(page);
          await page.getByRole('button').click();
          await page.getByText(form.failure).waitFor({ timeout: 5000 });
          assert.equal(await page.getByText(form.success).count(), 0);
          assert.equal(await page.locator('form a').getAttribute('href'), `mailto:${links.email}`);
          for (const [field, value] of Object.entries(MESSAGE)) {
            assert.equal(await page.inputValue(`[name=${field}]`), value);
          }
          assert.ok(await page.getByRole('button').isEnabled());
          assert.equal(sent.length, requests);
        }));
    }

    test('keyboard only: every control in order, always with visible focus, and the form can be sent', () =>
      withPage({ path, emailjs: 200 }, async (page, sent) => {
        const total = await page.evaluate(() => {
          window.controls = [...document.querySelectorAll('a[href], button, input, textarea')];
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

        await page.focus('[name=name]');
        for (const value of Object.values(MESSAGE)) {
          await page.keyboard.type(value);
          await page.keyboard.press('Tab');
        }
        await page.keyboard.press('Enter');
        await page.getByText(form.success).waitFor();
        assert.equal(sent.length, 1);

        await page.getByText(content.skipLink).focus();
        await page.keyboard.press('Enter');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
      }));
  });
}

test('/pt without the slash is the Portuguese page', () =>
  withPage({ path: '/pt' }, async (page) => {
    assert.equal(await page.locator('h1').innerText(), pt.hero.title);
    assert.ok(await page.getByRole('button', { name: pt.contact.form.submit }).isEnabled());
  }));

test('an unknown address gives the 404 page with links to both languages', () =>
  withPage({ path: '/nothing-here', expectLog: /404/ }, async (page) => {
    assert.deepEqual(
      await page.locator('a').evaluateAll((items) => items.map((item) => item.getAttribute('href'))),
      ['/', '/pt/'],
    );
  }));
