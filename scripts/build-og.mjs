// Renders the social images and the raster icons into public/.
// Usage: npm run og
// Needs Playwright with Chromium, which is not a dependency of this project.
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import en from '../src/content/en.js';
import pt from '../src/content/pt.js';
import { meta } from '../src/seo/head.js';

const ROOT = new URL('../', import.meta.url);
const content = { en, pt };
const card = {
  en: {
    role: 'Full Stack Developer',
    rows: [
      ['Stack', 'React, Node.js, TypeScript, Next.js, React Native'],
      ['Location', 'Brasília, Brazil, UTC-3'],
    ],
  },
  pt: {
    role: 'Desenvolvedor Full Stack',
    rows: [
      ['Stack', 'React, Node.js, TypeScript, Next.js, React Native'],
      ['Local', 'Brasília, Brasil, UTC-3'],
    ],
  },
};

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  console.error('Playwright was not found. Install it globally, then run this script again.');
  process.exit(1);
}

// The same three surfaces as the top of the page: the API behind the web and mobile apps.
function cardHtml(lang, font) {
  const { role, rows } = card[lang];
  return `<!DOCTYPE html><html lang="${meta[lang].htmlLang}"><meta charset="utf-8"><style>
    @font-face { font-family: Geist; src: url(data:font/woff2;base64,${font}); font-weight: 100 900; }
    * { box-sizing: border-box; margin: 0; }
    body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #F3F1EC; color: #1F1E1C; font: 300 32px/1.25 Geist; letter-spacing: -0.03em; }
    h1, h2, dl, div.plane { position: absolute; }
    h1 { left: 64px; top: 64px; font-size: 104px; font-weight: 300; line-height: 1; letter-spacing: -0.05em; }
    h2 { left: 68px; top: 296px; font-size: 40px; font-weight: 300; }
    dl { left: 68px; width: 500px; bottom: 60px; font-size: 27px; font-weight: 400; letter-spacing: -0.02em; }
    dd { text-wrap: balance; }
    dt { margin-top: 18px; color: #65645F; font-size: 22px; letter-spacing: 0; }
    .plane { padding: 26px 30px; border-radius: 30px; font-size: 40px; line-height: 1.05; }
    .api { left: 700px; top: 64px; width: 436px; height: 452px; background: #1F1E1C; color: #F8F7F3; }
    .web { left: 612px; top: 196px; width: 384px; height: 272px; background: #DAD6CD; }
    .mobile { left: 908px; top: 262px; width: 186px; height: 304px; background: #6B6F76; color: #FFF; }
  </style>
  <h1>Rodrigo<br>Brasil</h1><h2>${role}</h2>
  <dl>${rows.map(([term, value]) => `<dt>${term}</dt><dd>${value}</dd>`).join('')}</dl>
  ${content[lang].hero.layers.map(({ id, title }) => `<div class="plane ${id}">${title}</div>`).join('')}</html>`;
}

const iconHtml = (svg, size) =>
  `<!DOCTYPE html><style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`;

// An .ico file is a small directory followed by the images, here stored as PNG.
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map(({ png }) => png)]);
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const shoot = async (html, width, height, omitBackground = false) => {
    await page.setViewportSize({ width, height });
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    return page.screenshot({ omitBackground });
  };
  const save = async (name, data) => {
    await writeFile(new URL(`public/${name}`, ROOT), data);
    console.log(`public/${name}  ${(data.length / 1024).toFixed(1)} kB`);
  };

  const font = (await readFile(new URL('src/assets/fonts/geist-latin-wght-normal.woff2', ROOT))).toString('base64');
  for (const lang of Object.keys(card)) {
    await save(meta[lang].ogImage.slice(1), await shoot(cardHtml(lang, font), 1200, 630));
  }

  const icon = await readFile(new URL('public/favicon.svg', ROOT), 'utf8');
  const small = [];
  for (const size of [16, 32]) {
    small.push({ size, png: await shoot(iconHtml(icon, size), size, size, true) });
  }
  await save('favicon.ico', ico(small));
  await save('apple-touch-icon.png', await shoot(iconHtml(icon.replace('rx="7"', ''), 180), 180, 180));
} finally {
  await browser.close();
}
