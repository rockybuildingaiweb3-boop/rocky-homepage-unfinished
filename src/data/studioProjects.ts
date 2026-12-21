import type { StudioProject } from '../types';

const profile = 'https://github.com/rockybuildingaiweb3-boop';
const journal = `${profile}/RockyBlogForHomepage`;
const articles = `${journal}/blob/main/content/blog/2026`;
const profileLink = { type: 'github', text: 'GitHub profile', link: profile };

export const STUDIO_PROJECTS: StudioProject[] = [
  {
    id: 'rocky-blog',
    title: 'Rocky Blog',
    category: 'Personal Knowledge System',
    year: '2025',
    details: {
      summary: 'AI & Technology Journal',
      description:
        'I built Rocky Blog as a multilingual journal for my engineering notes. Each essay starts as an MDX file. Astro turns it into a static page and connects it to its translations, related essays and the archive.',
    },
    roles: ['Creator', 'Technical Writer', 'Full-Stack Developer'],
    image: '/assets/imgs/studio/project-1.jpg',
    imageWebp: '/assets/imgs/studio/project-1.webp',
    imageWidth: 960,
    imageHeight: 1440,
    links: [{ type: 'github', text: 'Source code', link: journal }],
    readings: {
      'en': [
        {
          title: 'Architecting a Decade-Long Technical System: Static Purity and Design Systems',
          href: `${articles}/designing-personal-publication/en.mdx`,
        },
        {
          title: 'The Renaissance of Static Architecture: Restraint over Complexity',
          href: `${articles}/future-of-static-web/en.mdx`,
        },
      ],
      'zh-CN': [
        {
          title: '构建十年可维护的技术系统：静态架构与设计系统的工程平衡',
          href: `${articles}/designing-personal-publication/zh-CN.mdx`,
        },
        {
          title: '静态架构的文艺复兴：为什么无服务器不等于无约束',
          href: `${articles}/future-of-static-web/zh-CN.mdx`,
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
    imageWebp: '/assets/imgs/studio/project-2.webp',
    imageWidth: 960,
    imageHeight: 720,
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
    imageWebp: '/assets/imgs/studio/project-3.webp',
    imageWidth: 960,
    imageHeight: 730,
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
    imageWebp: '/assets/imgs/studio/project-4.webp',
    imageWidth: 960,
    imageHeight: 1317,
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
    imageWebp: '/assets/imgs/studio/project-5.webp',
    imageWidth: 960,
    imageHeight: 1440,
    links: [profileLink],
    metadata: {
      client: 'Veritas Foundation',
      stack: 'Circom, SnarkJS, React 19, TypeScript',
    },
  },
];
