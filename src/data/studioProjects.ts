import type { StudioProject } from '../types';
import { BLOG_PAGES, BLOG_URL } from './site/blog';
import { GITHUB_PROFILE as profile } from './site/siteData';

const journal = `${profile}/RockyBlogForHomepage`;
const profileLink = { type: 'github', text: 'GitHub profile', link: profile };

export const STUDIO_PROJECTS: StudioProject[] = [
  {
    id: 'rocky-blog',
    title: 'Rocky Blog',
    category: 'Personal Knowledge System',
    year: '2025',
    details: {
      summary: 'Engineering Notes & Essays',
      description:
        'Rocky Blog is where I keep engineering notes and small stories from everyday life. I use Astro to turn each piece into a static page and connect it to translations, related posts and the archive.',
    },
    roles: ['Creator', 'Technical Writer', 'Full-Stack Developer'],
    image: '/assets/imgs/studio/project-1.jpg',
    imageWebp: '/assets/imgs/studio/journal.webp',
    imageWidth: 623,
    imageHeight: 836,
    links: [
      { type: 'website', text: 'imrocky.cv', link: BLOG_URL },
      { type: 'github', text: 'Project repository', link: journal },
    ],
    readings: {
      'en': [
        {
          title: 'A Rainy Saturday Afternoon',
          kind: 'essay', minutes: 1,
          introduction: 'The rain changes the plan. A pot of tea, a chair by the window and a book of short stories fill the afternoon.',
          href: `${BLOG_PAGES['en']}post/rainy-afternoon`,
        },
        {
          title: 'Welcome to Rocky Blog',
          kind: 'guide', minutes: 3,
          introduction: 'How Astro publishes a page, where React steps in, and what changes when you switch to focus mode.',
          href: `${BLOG_PAGES['en']}post/getting-started`,
        },
      ],
      'zh-CN': [
        {
          title: '下雨的周六下午',
          kind: 'essay', minutes: 1,
          introduction: '雨打乱了出门的计划。把椅子挪到窗边，正好有时间喝一壶茶，读完搁了许久的短篇集。',
          href: `${BLOG_PAGES['zh-CN']}post/rainy-afternoon`,
        },
        {
          title: '欢迎使用 Rocky Blog',
          kind: 'guide', minutes: 4,
          introduction: '从一篇文章怎样生成，到专注阅读时哪些东西会隐去，看看 Astro 和 React 如何分工。',
          href: `${BLOG_PAGES['zh-CN']}post/getting-started`,
        },
      ],
    },
    metadata: {
      client: 'Rocky Personal Project',
      stack: 'Astro, React, TypeScript, MDX, Tailwind CSS',
    },
  },
  {
    id: 'aether-protocol',
    title: 'Aether Protocol',
    category: 'Decentralized Architecture',
    year: '2025',
    details: {
      summary: 'On-Chain Interface System',
      description:
        'A trading interface for following liquidity across decentralized markets. The routing controls connect live charts and transaction flows to smart contracts.',
    },
    roles: ['Protocol Designer', 'Frontend Architecture', 'Smart Contract Integrations'],
    image: '/assets/imgs/studio/project-2.jpg',
    imageWebp: '/assets/imgs/studio/aether.webp',
    imageWidth: 623,
    imageHeight: 836,
    links: [profileLink],
    metadata: {
      client: 'Aether Labs',
      stack: 'Viem, Wagmi, React, Tailwind, Solidity',
    },
  },
  {
    id: 'neural-canvas',
    title: 'Neural Synthesizer',
    category: 'Generative Audio-Visual',
    year: '2024',
    details: {
      summary: 'Spatial Sound & Optics',
      description:
        'A microphone becomes the instrument. A field of particles responds to sound, using shaders to translate changes in live audio into movement and light.',
    },
    roles: ['Audio Programmer', 'Shader Developer', 'Interaction Designer'],
    image: '/assets/imgs/studio/project-3.jpg',
    imageWebp: '/assets/imgs/studio/synthesizer.webp',
    imageWidth: 623,
    imageHeight: 836,
    links: [profileLink],
    metadata: {
      client: 'Sonic Arts Initiative',
      stack: 'Web Audio API, Three.js, React, Node.js',
    },
  },
  {
    id: 'quantum-vault',
    title: 'Sovereign Nexus',
    category: 'Distributed Systems',
    year: '2024',
    details: {
      summary: 'Autonomous Agent Cluster',
      description:
        'A control room for a network of AI agents. A live graph shows how the agents share work and traces their interactions across the system.',
    },
    roles: ['Systems Architect', 'Full-Stack Developer', 'UI/UX Designer'],
    image: '/assets/imgs/studio/project-4.jpg',
    imageWebp: '/assets/imgs/studio/nexus.webp',
    imageWidth: 764,
    imageHeight: 1024,
    links: [profileLink],
    metadata: {
      client: 'Autonomous Edge Network',
      stack: 'Python, TypeScript, Vector DB, GraphQL',
    },
  },
  {
    id: 'veritas-identity',
    title: 'Veritas Zero',
    category: 'Zero-Knowledge Identity',
    year: '2024',
    details: {
      summary: 'ZK-Proof Credential Suite',
      description:
        'A credential interface for demonstrating a claim while keeping personal details private. The work pairs a verification protocol with the interactions people use to present their credentials.',
    },
    roles: ['ZK Research Engineer', 'Front-End Designer', 'Product Architect'],
    image: '/assets/imgs/studio/project-5.jpg',
    imageWebp: '/assets/imgs/studio/veritas.webp',
    imageWidth: 764,
    imageHeight: 1024,
    links: [profileLink],
    metadata: {
      client: 'Veritas Foundation',
      stack: 'Circom, SnarkJS, React 19, TypeScript',
    },
  },
];
