import { links } from './links.js';

export default {
  lang: 'en',
  htmlLang: 'en',
  skipLink: 'Skip to content',
  header: {
    name: 'Rodrigo Brasil',
    role: 'Full stack developer',
    navLabel: 'Main',
    nav: [
      { href: '#work', label: 'Work' },
      { href: '#skills', label: 'Stack' },
      { href: '#background', label: 'Background' },
      { href: '#contact', label: 'Contact' },
    ],
    langSwitch: { label: 'Português', href: '/pt/', hreflang: 'pt-BR' },
  },
  hero: {
    title: 'Full stack developer for web, mobile and the API behind them',
    lead: 'I maintain and develop DonorElevate, a donor engagement platform: a web app in React and Next.js, a mobile app in React Native and REST APIs in Node.js. I have worked remotely from Brazil for this US company since April 2022.',
    cvCta: 'Download CV (PDF)',
    emailCta: 'Email me',
    availability: 'Open to jobs in Brazil (remote, hybrid or on-site) and remote roles abroad',
    // The drawing beside the title: a few core tools for each layer.
    layers: [
      { id: 'api', title: 'API', items: ['Node.js', 'Express', 'REST APIs', 'MongoDB'] },
      { id: 'web', title: 'Web app', items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'] },
      { id: 'mobile', title: 'Mobile app', items: ['React Native', 'iOS', 'Android'] },
    ],
    facts: {
      label: 'Key facts',
      rows: [
        { term: 'Role', value: 'Full stack developer' },
        { term: 'Currently', value: 'DonorElevate (US), remote since 2022', href: links.donorElevate },
        { term: 'Location', value: 'Brasília, Brazil (UTC-3)' },
        { term: 'Main stack', value: 'React, Node.js, TypeScript, Next.js, React Native' },
      ],
    },
  },
  work: {
    title: 'Work',
    main: {
      name: 'DonorElevate',
      formerly: 'formerly Stacked Sports',
      role: 'Full stack developer',
      period: 'April 2022 to present',
      url: links.donorElevate,
      urlLabel: 'donorelevate.com',
      summary:
        'DonorElevate helps nonprofits and US college athletic departments stay in touch with donors by text, email and video. I work across the product: web app, mobile app and API. I joined on the front end and became full stack when we rebuilt the API in Node.js.',
      caseStudy: {
        title: 'Bulk messaging within provider rate limits',
        problemTitle: 'The problem',
        problem:
          'Many organizations send campaigns at the same time, and each SMS and email provider has its own sending limit. When a large send went over it, the provider refused messages and they were marked as failed.',
        flow: {
          description:
            'Diagram: campaigns from several organizations are split into batches, reserve capacity from one shared limit and go on to the provider. A message refused because of the limit returns to the queue and is sent later.',
          stages: [
            { id: 'campaigns', title: 'Campaigns' },
            { id: 'batches', title: 'Batches' },
            { id: 'limit', title: 'Limit' },
            { id: 'provider', title: 'Provider' },
          ],
          retry: 'Back to the queue',
        },
        stepsTitle: 'What I did',
        steps: [
          {
            title: 'Batches at the right time',
            text: 'A campaign can be split into batches, which only open automatically within sending hours.',
          },
          {
            title: 'One shared limit',
            text: 'Before sending SMS, each campaign reserves capacity from a single control per provider, so simultaneous sends from different organizations respect the same limit.',
          },
          {
            title: 'Retries without duplicates',
            text: 'If the SMS provider refuses a message because of the limit, the system retries and, if needed, returns it to the queue and continues later. If it is not certain that the message was refused, it is not sent again, so nobody gets it twice.',
          },
        ],
        resultTitle: 'What changed',
        result:
          'A rate limit refusal no longer becomes a permanent failure right away: the message waits its turn and the send continues.',
        toolsTitle: 'Tools',
        tools: ['Node.js', 'MongoDB', 'Cloud Tasks', 'Twilio', 'Bandwidth', 'SendGrid'],
      },
      areasTitle: 'What I work on',
      areas: [
        {
          id: 'web',
          title: 'Web app',
          text: 'I build features in React, Next.js and TypeScript, such as contact segments, data tables and message drafting, with Tailwind CSS, shadcn/ui and TanStack Query.',
        },
        {
          id: 'api',
          title: 'API and background jobs',
          text: 'I develop REST APIs in Node.js, Express and MongoDB, with queues, Pub/Sub and scheduled jobs. I follow production errors through Google Cloud logs, alerts and metrics.',
        },
        {
          id: 'mobile',
          title: 'Mobile app',
          text: 'I develop features for the app in React Native and TypeScript, for iOS and Android. The iOS version is on the App Store.',
          link: { label: 'App Store', href: links.appStore },
        },
        {
          id: 'messaging',
          title: 'Messaging and webhooks',
          text: 'SMS and email campaigns through Twilio and SendGrid, with webhooks that track delivery, opens and clicks. Also AI-assisted drafting and transcription.',
        },
        {
          id: 'integrations',
          title: 'Third-party integrations',
          text: "CRM sync with Salesforce, Pipedrive and Raiser's Edge NXT, Stripe and Google Calendar integrations, and CSV import to bring in existing contacts.",
        },
        {
          id: 'performance',
          title: 'Performance',
          text: 'I cut round trips to the server and React re-renders, and serve images at the right size, so that screens load and respond faster.',
        },
      ],
    },
    side: {
      name: 'Commerce platform and ERP for a dental supplies store',
      status: 'In development',
      period: 'Since December 2026',
      summary:
        'A side project for a store in Brasília: an online shop for customers and an ERP for the staff. The backend is Medusa v2 with Node.js and PostgreSQL, the storefront is Next.js and the ERP is React with Vite.',
      points: [
        {
          title: 'Retail and B2B pricing',
          text: 'Businesses go through an approval step and buy from price lists. Every pricing rule runs on the server.',
        },
        {
          title: 'Stock and store operations',
          text: 'A stock ledger, picking, point of sale, cash, purchases, and accounts payable and receivable.',
        },
        {
          title: 'Personal data',
          text: "Customer data flows designed around LGPD, Brazil's counterpart to the GDPR.",
        },
        {
          title: 'Automated tests and CI/CD',
          text: 'HTTP integration tests, a CI/CD pipeline and architecture decision records.',
        },
      ],
      note: 'Private client work, so there is no link.',
    },
  },
  skills: {
    title: 'Stack',
    groups: [
      {
        id: 'frontend',
        name: 'Front end',
        items: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'TanStack Query', 'shadcn/ui', 'Vite'],
      },
      {
        id: 'backend',
        name: 'Back end',
        items: ['Node.js', 'Express', 'REST APIs', 'MongoDB', 'PostgreSQL', 'Zod'],
      },
      { id: 'mobile', name: 'Mobile', items: ['React Native', 'iOS', 'Android'] },
      {
        id: 'cloud',
        name: 'Cloud and integrations',
        items: ['Google Cloud (GCP)', 'Cloud Run', 'Cloud Tasks (queues)', 'Pub/Sub (messaging)', 'Cloud Scheduler (scheduled jobs)', 'Stripe', 'Twilio', 'SendGrid', 'Firebase'],
      },
      {
        id: 'quality',
        name: 'Testing and delivery',
        items: ['CI/CD (GitHub Actions)', 'Docker', 'Automated tests (Jest, Playwright)', 'HTTP integration tests', 'Monorepo (Turborepo)', 'Monitoring (Google Cloud logs and alerts)', 'AI-assisted coding (Claude)'],
      },
      {
        id: 'studied',
        name: 'Used in study projects',
        items: ['AWS', 'MySQL', 'Java', 'Spring Boot', 'C#'],
      },
    ],
  },
  background: {
    title: 'Background',
    paragraphs: [
      'I have a degree in electrical engineering. I started out on installation designs for telecom sites, then ran daily operations as a team lead at GROW Mobility. During the Covid-19 pandemic I changed careers to software, with a Digital House scholarship offered by Mercado Livre and Globant.',
      'In April 2022 I joined a US company, working only on the front end of RecruitSuite, its college recruiting product, whose sale to Teamworks was announced that October. I then took part in rebuilding the API in Node.js and have worked full stack ever since. Today I maintain and develop DonorElevate.',
    ],
    photoAlt: 'Rodrigo Brasil smiling outdoors, with short dark hair and a beard',
    experienceTitle: 'Experience',
    experience: [
      {
        id: 'donorelevate',
        role: 'Full stack developer',
        org: 'DonorElevate',
        place: 'US company, remote from Brasília',
        period: 'April 2022 to present',
        text: 'Maintain and develop the web app, mobile app and API in React, React Native and Node.js. Started on the front end, now full stack.',
      },
      {
        id: 'grow',
        role: 'Team lead, operations',
        org: 'GROW Mobility',
        place: 'Brasília, Brazil',
        period: 'January 2019 to January 2020',
        text: 'Ran daily operations, tracked the fleet inventory through databases and set up onboarding training.',
      },
      {
        id: 'cienge',
        role: 'Projects intern',
        org: 'Cienge Engenharia',
        place: 'Brasília, Brazil',
        period: 'May 2017 to February 2018',
        text: 'Prepared installation designs for telecom sites and monitored their electrical, alarm and CCTV systems.',
      },
    ],
    educationTitle: 'Education',
    education: [
      {
        id: 'ctd-fullstack',
        title: 'Certified Tech Developer, Full Stack',
        org: 'Digital House',
        period: 'Started in 2021',
        text: 'Scholarship offered by Mercado Livre and Globant.',
        link: {
          label: 'Full stack certificate',
          href: 'https://drive.google.com/file/d/1hv73gUvAyGXGgWi-AT43kev1XowQnoNC/view',
        },
      },
      {
        id: 'ctd-backend',
        title: 'Certified Tech Developer, Back End Specialist',
        org: 'Digital House',
        link: {
          label: 'Back end certificate',
          href: 'https://drive.google.com/file/d/1T_Esw1NYJBELu8LNB4Z5i0EbPM34UeBW/view',
        },
      },
      {
        id: 'electrical',
        title: 'Electrical Engineering (BEng)',
        org: 'Centro Universitário IESB, Brasília',
        period: '2013 to 2018',
      },
    ],
  },
  projects: {
    title: 'Early study projects',
    intro: 'What I built while learning, in 2021 and 2022. They show where I started, not how I work today. The interfaces are mostly in Portuguese.',
    items: [
      {
        id: 'ecommerce',
        name: 'E-commerce store',
        tech: 'React, Spring Boot',
        text: 'A team project from the Digital House course: product listings and a cart in React, on top of a Spring Boot API.',
        imageAlt: 'Store home page with featured TVs, a phone and a row of gaming monitors with prices',
        liveUrl: 'https://ctd-checkpoint-integrador-frontend-three.vercel.app/',
        codeUrl: 'https://github.com/rodrigo-brasil/ctd-checkpoint-integrador-frontend',
      },
      {
        id: 'expenses',
        name: 'Expense tracker',
        tech: 'React, Context API, custom hooks',
        text: 'Set a planned amount for each category, add expenses and see what is left for the month.',
        imageAlt: 'Expense tracker showing planned, remaining and spent totals above two budget categories',
        liveUrl: 'https://controle-financeiro-taupe.vercel.app/',
        codeUrl: 'https://github.com/rodrigo-brasil/controle-financeiro',
      },
      {
        id: 'minesweeper',
        name: 'Minesweeper',
        tech: 'JavaScript, HTML, CSS',
        text: 'The classic game without any library, with flags, a timer and three difficulty levels.',
        imageAlt: 'Minesweeper board in play, with a mine counter, a timer and three difficulty buttons',
        liveUrl: 'https://rodrigo-brasil.github.io/campo-minado/',
        codeUrl: 'https://github.com/rodrigo-brasil/campo-minado',
      },
    ],
    liveLabel: 'Live site',
    codeLabel: 'Code',
  },
  contact: {
    title: 'Contact',
    text: 'If you have a job in Brazil or a remote role abroad, or a question about my work, email me or use the form. I am in Brasília, UTC-3.',
    linksLabel: 'Contact links',
    linkedinLabel: 'LinkedIn',
    githubLabel: 'GitHub',
    form: {
      title: 'Send a message',
      name: 'Name',
      email: 'Email',
      subject: 'Subject',
      message: 'Message',
      submit: 'Send message',
      sending: 'Sending...',
      errors: {
        required: 'Fill in this field.',
        email: 'Enter a valid email, like name@example.com.',
        summary: 'Not sent yet. Check the marked fields.',
      },
      success: 'Message sent. Thank you, I will reply by email.',
      failure: 'Your message was not sent, but the text is still here. Try again, or write to me at',
      noscript: 'This form needs JavaScript. Without it, please use my email address on this page.',
    },
  },
  footer: {
    copyright: '© Rodrigo Brasil',
    source: 'Source code on GitHub',
    sourceUrl: 'https://github.com/rodrigo-brasil/portifolio',
  },
};
