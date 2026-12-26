// Head tags for both languages. Pure ESM: used by the prerender step, the OG
// image script and the tests, so keep it free of asset and JSX imports.

export const SITE_URL = 'https://rodrigobrasil.dev.br';

export const meta = {
  en: {
    path: '/',
    htmlLang: 'en',
    ogLocale: 'en_US',
    title: 'Rodrigo Brasil | Full Stack Developer, React and Node.js',
    description:
      'Full stack developer in Brasília, Brazil (UTC-3). I work on the DonorElevate web app, mobile app and API with TypeScript, React and Node.js.',
    ogTitle: 'Rodrigo Brasil, Full Stack Developer',
    ogDescription:
      'I work on one product across web, mobile and API with TypeScript, React, React Native and Node.js. Based in Brasília, Brazil (UTC-3).',
    ogImage: '/og.png',
    ogImageAlt:
      'Rodrigo Brasil, Full Stack Developer. TypeScript, React, React Native, Node.js. Brasília, Brazil, UTC-3.',
  },
  pt: {
    path: '/pt/',
    htmlLang: 'pt-BR',
    ogLocale: 'pt_BR',
    title: 'Rodrigo Brasil | Desenvolvedor Full Stack, React e Node.js',
    description:
      'Desenvolvedor full stack em Brasília (UTC-3). Trabalho no app web, no app mobile e na API da DonorElevate com TypeScript, React e Node.js.',
    ogTitle: 'Rodrigo Brasil, Desenvolvedor Full Stack',
    ogDescription:
      'Trabalho em um mesmo produto na web, no mobile e na API com TypeScript, React, React Native e Node.js. Moro em Brasília (UTC-3).',
    ogImage: '/og-pt.png',
    ogImageAlt:
      'Rodrigo Brasil, Desenvolvedor Full Stack. TypeScript, React, React Native, Node.js. Brasília, Brasil, UTC-3.',
  },
};

const LANGS = Object.keys(meta);
const JOB_TITLE = { en: 'Full Stack Developer', pt: 'Desenvolvedor Full Stack' };
const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const absolute = (path) => new URL(path, SITE_URL).href;

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function structuredData(lang) {
  const m = meta[lang];
  const url = absolute(m.path);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: absolute('/'),
        name: 'Rodrigo Brasil',
        inLanguage: LANGS.map((l) => meta[l].htmlLang),
        publisher: { '@id': PERSON_ID },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${url}#profilepage`,
        url,
        name: m.title,
        description: m.description,
        inLanguage: m.htmlLang,
        isPartOf: { '@id': WEBSITE_ID },
        mainEntity: { '@id': PERSON_ID },
      },
      {
        '@type': 'Person',
        '@id': PERSON_ID,
        name: 'Rodrigo Brasil',
        alternateName: 'Rodrigo Sousa Brasil',
        jobTitle: JOB_TITLE[lang],
        url: absolute('/'),
        image: absolute(m.ogImage),
        email: 'mailto:maic_rodrigo@outlook.com',
        sameAs: [
          'https://github.com/rodrigo-brasil',
          'https://www.linkedin.com/in/rodrigo-brasil-272312178/',
        ],
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Brasília',
          addressCountry: 'BR',
        },
        worksFor: {
          '@type': 'Organization',
          name: 'DonorElevate',
          url: 'https://donorelevate.com',
        },
        alumniOf: [
          { '@type': 'CollegeOrUniversity', name: 'Centro Universitário IESB' },
          { '@type': 'EducationalOrganization', name: 'Digital House' },
        ],
        knowsAbout: [
          'TypeScript',
          'React',
          'Next.js',
          'React Native',
          'Expo',
          'Node.js',
          'Express',
          'MongoDB',
          'PostgreSQL',
          'Google Cloud',
        ],
      },
    ],
  };
}

export function renderHead(lang) {
  const m = meta[lang];
  if (!m) throw new Error(`renderHead: unknown language "${lang}"`);

  const url = absolute(m.path);
  const image = absolute(m.ogImage);

  const tag = (name, attrs) =>
    `<${name} ${Object.entries(attrs)
      .map(([key, value]) => `${key}="${escapeHtml(value)}"`)
      .join(' ')}>`;
  const link = (attrs) => tag('link', attrs);
  const named = (name, content) => tag('meta', { name, content });
  const property = (prop, content) => tag('meta', { property: prop, content });

  // "<" inside a script element could close it early, so it is written as \u003c.
  const jsonLd = JSON.stringify(structuredData(lang)).replace(/</g, '\\u003c');

  return [
    `<title>${escapeHtml(m.title)}</title>`,
    named('description', m.description),
    link({ rel: 'canonical', href: url }),
    ...LANGS.map((l) =>
      link({ rel: 'alternate', hreflang: meta[l].htmlLang, href: absolute(meta[l].path) }),
    ),
    link({ rel: 'alternate', hreflang: 'x-default', href: absolute(meta.en.path) }),

    property('og:type', 'website'),
    property('og:site_name', 'Rodrigo Brasil'),
    property('og:url', url),
    property('og:title', m.ogTitle),
    property('og:description', m.ogDescription),
    property('og:locale', m.ogLocale),
    ...LANGS.filter((l) => l !== lang).map((l) =>
      property('og:locale:alternate', meta[l].ogLocale),
    ),
    property('og:image', image),
    property('og:image:type', 'image/png'),
    property('og:image:width', '1200'),
    property('og:image:height', '630'),
    property('og:image:alt', m.ogImageAlt),

    named('twitter:card', 'summary_large_image'),
    named('twitter:title', m.ogTitle),
    named('twitter:description', m.ogDescription),
    named('twitter:image', image),
    named('twitter:image:alt', m.ogImageAlt),

    link({ rel: 'icon', href: '/favicon.ico', sizes: '32x32' }),
    link({ rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }),
    link({ rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }),

    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join('\n');
}
