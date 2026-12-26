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

// The same three slabs as the top of the page, with the styles of the page.
const TONES = { api: ['graphite', 'lane', 5], web: ['stone', 'row', 5], mobile: ['slate', 'bubble', 4] };
const slab = ({ id, title }) => {
  const [tone, piece, count] = TONES[id];
  return `<div class="layer layer--${id} slab tone-${tone}"><p>${title}</p>
    <div class="layer__drawing">${`<i class="${piece}"></i>`.repeat(count)}</div></div>`;
};

function cardHtml(lang, font, styles) {
  const { role, rows } = card[lang];
  return `<!DOCTYPE html><html lang="${meta[lang].htmlLang}"><meta charset="utf-8"><style>${styles}
    @font-face { font-family: Geist; src: url(data:font/woff2;base64,${font}); font-weight: 100 900; }
    body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: linear-gradient(#F8F6F1, #E3DFD6 55%, #C9C3B6); }
    h1, h2, dl { position: absolute; left: 64px; font-weight: 300; }
    h1 { top: 64px; font-size: 104px; line-height: 1; letter-spacing: -0.05em; }
    h2 { left: 68px; top: 298px; font-size: 35px; letter-spacing: -0.03em; }
    dl { left: 68px; bottom: 60px; width: 420px; font-size: 26px; font-weight: 400; line-height: 1.25; letter-spacing: -0.02em; }
    dd { text-wrap: balance; }
    dt { margin-top: 18px; font-size: 21px; letter-spacing: 0; }
    .layers { position: absolute; left: 470px; top: 28px; width: 710px; }
    .layer--api .layer__drawing { top: 12cqi; }
  </style>
  <h1>Rodrigo<br>Brasil</h1><h2>${role}</h2>
  <dl>${rows.map(([term, value]) => `<dt>${term}</dt><dd>${value}</dd>`).join('')}</dl>
  <div class="layers"><div class="layers__space"><div class="layers__scene">
    ${content[lang].hero.layers.map(slab).join('')}</div></div></div></html>`;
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
  const sheets = ['base', 'depth'].map((name) => readFile(new URL(`src/styles/${name}.css`, ROOT), 'utf8'));
  // The font of the page is embedded instead of linked.
  const styles = (await Promise.all(sheets)).join('').replace(/@font-face \{[^}]*\}/g, '');
  for (const lang of Object.keys(card)) {
    await save(meta[lang].ogImage.slice(1), await shoot(cardHtml(lang, font, styles), 1200, 630));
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
