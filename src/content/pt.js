import { links } from './links.js';

export default {
  lang: 'pt',
  htmlLang: 'pt-BR',
  skipLink: 'Pular para o conteúdo',
  header: {
    name: 'Rodrigo Brasil',
    role: 'Desenvolvedor full stack',
    navLabel: 'Principal',
    nav: [
      { href: '#work', label: 'Trabalho' },
      { href: '#skills', label: 'Stack' },
      { href: '#background', label: 'Trajetória' },
      { href: '#contact', label: 'Contato' },
    ],
    langSwitch: { label: 'English', href: '/', hreflang: 'en' },
  },
  hero: {
    title: 'Desenvolvedor full stack: web, mobile e a API por trás dos dois',
    lead: 'Mantenho e desenvolvo a DonorElevate, uma plataforma de relacionamento com doadores: app web em React e Next.js, app mobile em React Native e APIs REST em Node.js. Trabalho remoto do Brasil para essa empresa dos EUA desde abril de 2022.',
    cvCta: 'Baixar currículo (PDF)',
    emailCta: 'Enviar e-mail',
    availability: 'Disponível para vagas no Brasil (remotas, híbridas ou presenciais) e remotas no exterior',
    // The drawing beside the title: a few core tools for each layer.
    layers: [
      { id: 'api', title: 'API', items: ['Node.js', 'Express', 'APIs REST', 'MongoDB'] },
      { id: 'web', title: 'App web', items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'] },
      { id: 'mobile', title: 'App mobile', items: ['React Native', 'iOS', 'Android'] },
    ],
    facts: {
      label: 'Resumo',
      rows: [
        { term: 'Cargo', value: 'Desenvolvedor full stack' },
        { term: 'Hoje', value: 'DonorElevate (EUA), remoto desde 2022', href: links.donorElevate },
        { term: 'Onde', value: 'Brasília, Brasil (UTC-3)' },
        { term: 'Stack principal', value: 'React, Node.js, TypeScript, Next.js, React Native' },
      ],
    },
  },
  work: {
    title: 'Trabalho',
    main: {
      name: 'DonorElevate',
      formerly: 'antiga Stacked Sports',
      role: 'Desenvolvedor full stack',
      period: 'Abril de 2022 até hoje',
      url: links.donorElevate,
      urlLabel: 'donorelevate.com',
      summary:
        'A DonorElevate ajuda ONGs e departamentos esportivos de universidades dos EUA a manter contato com doadores por SMS, e-mail e vídeo. Atuo em todo o produto: app web, app mobile e API. Entrei no front-end e me tornei full stack quando refizemos a API em Node.js.',
      caseStudy: {
        title: 'Envio em massa sem estourar o limite dos provedores',
        problemTitle: 'O problema',
        problem:
          'Várias organizações enviam campanhas ao mesmo tempo, e cada provedor de SMS e e-mail tem o próprio limite de envio. Quando um envio grande passava do limite, o provedor recusava mensagens, e elas ficavam como falha.',
        flow: {
          description:
            'Diagrama: campanhas de várias organizações são divididas em lotes, reservam capacidade em um limite compartilhado e seguem para o provedor. Uma mensagem recusada por limite volta para a fila e é enviada depois.',
          stages: [
            { id: 'campaigns', title: 'Campanhas' },
            { id: 'batches', title: 'Lotes' },
            { id: 'limit', title: 'Limite' },
            { id: 'provider', title: 'Provedor' },
          ],
          retry: 'Volta para a fila',
        },
        stepsTitle: 'O que eu fiz',
        steps: [
          {
            title: 'Lotes no horário certo',
            text: 'A campanha pode ser dividida em lotes, que só abrem sozinhos dentro do horário de envio.',
          },
          {
            title: 'Um limite compartilhado',
            text: 'Antes de enviar SMS, cada campanha reserva capacidade em um controle único por provedor. Assim, envios simultâneos de várias organizações respeitam o mesmo limite.',
          },
          {
            title: 'Nova tentativa sem duplicar',
            text: 'Se o provedor de SMS recusa por limite, o sistema tenta de novo e, se preciso, devolve a mensagem para a fila e continua depois. Se não há certeza de que ela foi recusada, não reenvia, para ninguém receber duas vezes.',
          },
        ],
        resultTitle: 'O que mudou',
        result:
          'Uma recusa por limite deixou de virar falha definitiva na hora: a mensagem espera a vez e o envio continua.',
        toolsTitle: 'Ferramentas',
        tools: ['Node.js', 'MongoDB', 'Cloud Tasks', 'Twilio', 'Bandwidth', 'SendGrid'],
      },
      areasTitle: 'No que eu trabalho',
      areas: [
        {
          id: 'web',
          title: 'App web',
          text: 'Desenvolvo funcionalidades em React, Next.js e TypeScript, como segmentos de contatos, tabelas de dados e rascunho de mensagens, com Tailwind CSS, shadcn/ui e TanStack Query.',
        },
        {
          id: 'api',
          title: 'API, filas e agendamentos',
          text: 'Desenvolvo APIs REST em Node.js, Express e MongoDB, com filas, Pub/Sub e tarefas agendadas. Acompanho erros em produção por logs, alertas e métricas do Google Cloud.',
        },
        {
          id: 'mobile',
          title: 'App mobile',
          text: 'Desenvolvo funcionalidades do app em React Native e TypeScript, para iOS e Android. A versão iOS está na App Store.',
          link: { label: 'App Store', href: links.appStore },
        },
        {
          id: 'messaging',
          title: 'Mensagens e webhooks',
          text: 'Campanhas de SMS e e-mail com Twilio e SendGrid, com webhooks que registram entregas, aberturas e cliques. Também rascunho com IA e transcrição de mídia.',
        },
        {
          id: 'integrations',
          title: 'Integrações com terceiros',
          text: "Sincronização com os CRMs Salesforce, Pipedrive e Raiser's Edge NXT, integrações com Stripe e Google Calendar e importação por CSV para trazer contatos existentes.",
        },
        {
          id: 'performance',
          title: 'Performance',
          text: 'Reduzo chamadas ao servidor e re-renders no React e entrego imagens no tamanho certo, para as telas carregarem e responderem mais rápido.',
        },
      ],
    },
    side: {
      name: 'E-commerce e ERP para uma loja de produtos odontológicos',
      status: 'Em desenvolvimento',
      period: 'Desde dezembro de 2026',
      summary:
        'Um projeto paralelo para uma loja de Brasília: a loja virtual para os clientes e o ERP para a equipe. O back-end é Medusa v2 com Node.js e PostgreSQL, a loja é Next.js e o ERP é React com Vite.',
      points: [
        {
          title: 'Preços no varejo e no B2B',
          text: 'Empresas passam por aprovação e compram por tabelas de preço. Toda regra de preço roda no servidor.',
        },
        {
          title: 'Estoque e rotina da loja',
          text: 'Livro de movimentações de estoque, separação de pedidos, PDV, caixa, compras e contas a pagar e a receber.',
        },
        {
          title: 'Dados pessoais',
          text: 'Os fluxos com dados de clientes são pensados para a LGPD.',
        },
        {
          title: 'Testes automatizados e CI/CD',
          text: 'Testes de integração HTTP, pipeline de CI/CD e registro das decisões de arquitetura (ADRs).',
        },
      ],
      note: 'É um projeto privado de cliente, por isso não há link.',
    },
  },
  skills: {
    title: 'Stack',
    groups: [
      {
        id: 'frontend',
        name: 'Front-end',
        items: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'TanStack Query', 'shadcn/ui', 'Vite'],
      },
      {
        id: 'backend',
        name: 'Back-end',
        items: ['Node.js', 'Express', 'APIs REST', 'MongoDB', 'PostgreSQL', 'Zod'],
      },
      { id: 'mobile', name: 'Mobile', items: ['React Native', 'iOS', 'Android'] },
      {
        id: 'cloud',
        name: 'Nuvem e integrações',
        items: ['Google Cloud (GCP)', 'Cloud Run', 'Cloud Tasks (filas)', 'Pub/Sub (mensageria)', 'Cloud Scheduler (tarefas agendadas)', 'Stripe', 'Twilio', 'SendGrid', 'Firebase'],
      },
      {
        id: 'quality',
        name: 'Testes e entrega',
        items: ['CI/CD (GitHub Actions)', 'Docker', 'Testes automatizados (Jest, Playwright)', 'Testes de integração HTTP', 'Monorepo (Turborepo)', 'Monitoramento (logs e alertas no Google Cloud)', 'Programação com IA (Claude)'],
      },
      {
        id: 'studied',
        name: 'Usei em projetos de estudo',
        items: ['AWS', 'MySQL', 'Java', 'Spring Boot', 'C#'],
      },
    ],
  },
  background: {
    title: 'Trajetória',
    paragraphs: [
      'Sou formado em engenharia elétrica. Comecei projetando instalações de telecomunicações e depois fui líder de equipe na operação da GROW Mobility. Na pandemia de Covid-19 mudei de carreira para a programação, com uma bolsa do Mercado Livre e da Globant na Digital House.',
      'Em abril de 2022 entrei em uma empresa dos EUA, só no front-end do RecruitSuite, produto dela para recrutamento de atletas universitários. A venda dele para a Teamworks foi anunciada em outubro daquele ano. Depois participei da reconstrução da API em Node.js e, desde então, trabalho como full stack. Hoje mantenho e desenvolvo a DonorElevate.',
    ],
    photoAlt: 'Rodrigo Brasil sorrindo ao ar livre, de cabelo curto escuro e barba',
    experienceTitle: 'Experiência',
    experience: [
      {
        id: 'donorelevate',
        role: 'Desenvolvedor full stack',
        org: 'DonorElevate',
        place: 'Empresa dos EUA, remoto de Brasília',
        period: 'Abril de 2022 até hoje',
        text: 'Mantenho e desenvolvo o app web, o app mobile e a API em React, React Native e Node.js. Comecei no front-end e hoje sou full stack.',
      },
      {
        id: 'grow',
        role: 'Líder de equipe, operações',
        org: 'GROW Mobility',
        place: 'Brasília, DF',
        period: 'Janeiro de 2019 a janeiro de 2020',
        text: 'Cuidei da operação diária, acompanhei o inventário da frota em bancos de dados e montei o treinamento de novos colaboradores.',
      },
      {
        id: 'cienge',
        role: 'Estagiário de projetos',
        org: 'Cienge Engenharia',
        place: 'Brasília, DF',
        period: 'Maio de 2017 a fevereiro de 2018',
        text: 'Projetei instalações de telecomunicações e monitorei os sistemas elétrico, de alarme e de CFTV das estações.',
      },
    ],
    educationTitle: 'Formação',
    education: [
      {
        id: 'ctd-fullstack',
        title: 'Certified Tech Developer, Full Stack',
        org: 'Digital House',
        period: 'Início em 2021',
        text: 'Bolsa oferecida pelo Mercado Livre e pela Globant.',
        link: {
          label: 'Certificado full stack',
          href: 'https://drive.google.com/file/d/1hv73gUvAyGXGgWi-AT43kev1XowQnoNC/view',
        },
      },
      {
        id: 'ctd-backend',
        title: 'Certified Tech Developer, Back End Specialist',
        org: 'Digital House',
        link: {
          label: 'Certificado back-end',
          href: 'https://drive.google.com/file/d/1T_Esw1NYJBELu8LNB4Z5i0EbPM34UeBW/view',
        },
      },
      {
        id: 'electrical',
        title: 'Bacharelado em Engenharia Elétrica',
        org: 'Centro Universitário IESB, Brasília',
        period: '2013 a 2018',
      },
    ],
  },
  projects: {
    title: 'Primeiros projetos de estudo',
    intro: 'O que fiz enquanto aprendia a programar, em 2021 e 2022. Mostram de onde parti, não como trabalho hoje.',
    items: [
      {
        id: 'ecommerce',
        name: 'E-commerce',
        tech: 'React, Spring Boot',
        text: 'Projeto em equipe do curso da Digital House: vitrine de produtos e carrinho em React, com uma API em Spring Boot.',
        imageAlt: 'Página inicial da loja com TVs e celular em destaque e uma linha de monitores gamer com preços',
        liveUrl: 'https://ctd-checkpoint-integrador-frontend-three.vercel.app/',
        codeUrl: 'https://github.com/rodrigo-brasil/ctd-checkpoint-integrador-frontend',
      },
      {
        id: 'expenses',
        name: 'Controle de despesas',
        tech: 'React, Context API, hooks customizados',
        text: 'Você define um valor planejado por categoria, lança as despesas e vê quanto sobra no mês.',
        imageAlt: 'Controle de despesas com saldo planejado, saldo restante e total gasto acima de duas categorias',
        liveUrl: 'https://controle-financeiro-taupe.vercel.app/',
        codeUrl: 'https://github.com/rodrigo-brasil/controle-financeiro',
      },
      {
        id: 'minesweeper',
        name: 'Campo minado',
        tech: 'JavaScript, HTML, CSS',
        text: 'O jogo clássico sem nenhuma biblioteca, com bandeiras, cronômetro e três níveis de dificuldade.',
        imageAlt: 'Campo minado em andamento, com contador de minas, cronômetro e três botões de dificuldade',
        liveUrl: 'https://rodrigo-brasil.github.io/campo-minado/',
        codeUrl: 'https://github.com/rodrigo-brasil/campo-minado',
      },
    ],
    liveLabel: 'Ver no ar',
    codeLabel: 'Código',
  },
  contact: {
    title: 'Contato',
    text: 'Se você tem uma vaga no Brasil (CLT ou PJ), uma vaga remota no exterior ou uma pergunta sobre o meu trabalho, mande um e-mail ou use o formulário. Prefiro trabalho remoto. Estou em Brasília, UTC-3.',
    linksLabel: 'Links de contato',
    linkedinLabel: 'LinkedIn',
    githubLabel: 'GitHub',
    form: {
      title: 'Envie uma mensagem',
      name: 'Nome',
      email: 'E-mail',
      subject: 'Assunto',
      message: 'Mensagem',
      submit: 'Enviar mensagem',
      sending: 'Enviando...',
      errors: {
        required: 'Preencha este campo.',
        email: 'Digite um e-mail válido, como nome@exemplo.com.',
        summary: 'Ainda não foi enviada. Confira os campos marcados.',
      },
      success: 'Mensagem enviada. Obrigado! Respondo por e-mail.',
      failure: 'A mensagem não foi enviada, mas o texto continua aqui. Tente de novo ou escreva para',
      noscript: 'Este formulário precisa de JavaScript. Sem ele, use o meu e-mail que está nesta página.',
    },
  },
  footer: {
    copyright: '© Rodrigo Brasil',
    source: 'Código no GitHub',
    sourceUrl: 'https://github.com/rodrigo-brasil/portifolio',
  },
};
