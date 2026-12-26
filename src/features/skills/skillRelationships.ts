/**
 * AUTHORITATIVE SKILL RELATIONSHIPS, TIERS & TELEMETRY KNOWLEDGE GRAPH
 * 
 * Defines:
 * 1. Three-Tier Architectural Hierarchy:
 *    - Tier 1: Core engineering identity (large, prominent ambient aura, planet anchor)
 *    - Tier 2: Professional production tools (standard scale, balanced resonance)
 *    - Tier 3: Supporting ecosystem (compact, quiet precision)
 * 2. Cross-Disciplinary Semantic Knowledge Links:
 *    - Bidirectional and contextual relationships across the atlas
 * 3. Editorial Telemetry Philosophy Quotes:
 *    - Futuristic system interface copy for the HUD telemetry layer
 */

import { AI_TOPICS } from '../../data/aiAtlas';
import { SkillTier, SKILLS_DATA } from '../../data/skills';
export type { SkillTier };

export interface SkillKnowledgeMeta {
  tier: SkillTier;
  editorialSummary: string;
  relatedIds: string[];
}

export const SKILL_KNOWLEDGE_MAP: Record<string, SkillKnowledgeMeta> = {
  // ─── 01: CORE FRONTEND & INTERACTION ───
  'typescript': {
    tier: 'core',
    editorialSummary: 'Structural type soundness transforms refactoring from an anxiety-driven gamble into a deterministic mathematical operation.',
    relatedIds: ['javascript', 'react', 'nextdotjs', 'trpc', 'prisma', 'nodedotjs', 'viem'],
  },
  'javascript': {
    tier: 'professional',
    editorialSummary: "Beyond syntax, mastering V8's hidden classes and the event loop queue separates surface scripting from high-performance systems engineering.",
    relatedIds: ['typescript', 'html5', 'nodedotjs', 'react', 'vite'],
  },
  'react': {
    tier: 'core',
    editorialSummary: 'A deterministic state machine for controlling how interfaces evolve over time through immutable reactive reconciliation.',
    relatedIds: ['nextdotjs', 'typescript', 'tailwindcss', 'framer', 'r3f', 'wagmi'],
  },
  'nextdotjs': {
    tier: 'core',
    editorialSummary: 'Streaming server components and granular edge revalidation deliver native-feeling instantaneous loads at global scale.',
    relatedIds: ['react', 'typescript', 'tailwindcss', 'vercel', 'trpc', 'nodedotjs'],
  },
  'svelte': {
    tier: 'professional',
    editorialSummary: 'Compile-time reactivity shifts runtime DOM overhead into zero-cost surgical mutations.',
    relatedIds: ['typescript', 'javascript', 'html5', 'vite'],
  },
  'tailwindcss': {
    tier: 'professional',
    editorialSummary: 'Design-system consistency enforced through utility constraints without context-switching stylesheets.',
    relatedIds: ['react', 'nextdotjs', 'html5', 'framer'],
  },
  'framer': {
    tier: 'professional',
    editorialSummary: 'Physics-based spring dynamics that elevate micro-interactions into tactile digital artifacts.',
    relatedIds: ['react', 'tailwindcss', 'greensock', 'rive'],
  },
  'greensock': {
    tier: 'professional',
    editorialSummary: 'Sub-pixel timeline choreography with bulletproof cross-browser scroll acceleration.',
    relatedIds: ['framer', 'threedotjs', 'canvasapi', 'javascript'],
  },
  'html5': {
    tier: 'professional',
    editorialSummary: 'Semantic document topology and accessibility primitives underpinning modern web architecture.',
    relatedIds: ['javascript', 'typescript', 'tailwindcss', 'canvasapi'],
  },
  'vite': {
    tier: 'professional',
    editorialSummary: 'Native ESM dev servers with lightning-fast Hot Module Replacement and Rollup production pipelines.',
    relatedIds: ['typescript', 'react', 'svelte', 'nodedotjs'],
  },
  'rive': {
    tier: 'ecosystem',
    editorialSummary: 'Interactive vector runtime state machines delivering 120fps procedural game and UI animations.',
    relatedIds: ['framer', 'greensock', 'canvasapi', 'spline'],
  },

  // ─── 02: 3D & GRAPHICS ───
  'threedotjs': {
    tier: 'core',
    editorialSummary: 'The declarative bridge between scene graph hierarchies and hardware-accelerated WebGL pipelines.',
    relatedIds: ['webgl', 'glsl', 'r3f', 'webgpu', 'blender', 'spline'],
  },
  'webgl': {
    tier: 'core',
    editorialSummary: 'Direct GPU rasterization pipelines turning mathematical vector algebra into real-time screen pixels.',
    relatedIds: ['threedotjs', 'glsl', 'webgpu', 'r3f', 'canvasapi'],
  },
  'glsl': {
    tier: 'professional',
    editorialSummary: 'Embarrassingly parallel shader code executed concurrently across thousands of GPU cores.',
    relatedIds: ['webgl', 'threedotjs', 'webgpu', 'r3f'],
  },
  'webgpu': {
    tier: 'professional',
    editorialSummary: 'Modern low-overhead GPU compute and rendering API bypassing driver CPU bottlenecks.',
    relatedIds: ['webgl', 'threedotjs', 'glsl'],
  },
  'r3f': {
    tier: 'professional',
    editorialSummary: 'React ecosystem declarative state semantics applied seamlessly to complex Three.js render loops.',
    relatedIds: ['threedotjs', 'react', 'webgl', 'glsl', 'draco'],
  },
  'blender': {
    tier: 'professional',
    editorialSummary: 'Poly-modeling, topology retopology, UV unwrapping, and asset optimization for web engines.',
    relatedIds: ['threedotjs', 'draco', 'spline', 'unity'],
  },
  'spline': {
    tier: 'ecosystem',
    editorialSummary: 'Real-time collaborative 3D scene sculpting with lightweight web-embeddable physics simulations.',
    relatedIds: ['threedotjs', 'blender', 'rive', 'framer'],
  },
  'draco': {
    tier: 'ecosystem',
    editorialSummary: 'High-ratio geometric 3D mesh compression minimizing network payload latency for dense assets.',
    relatedIds: ['threedotjs', 'r3f', 'blender'],
  },
  'canvasapi': {
    tier: 'professional',
    editorialSummary: 'Immediate-mode 2D bitmap rendering surface for particle systems, charts, and image manipulation.',
    relatedIds: ['webgl', 'javascript', 'html5', 'greensock'],
  },
  'babylondotjs': {
    tier: 'ecosystem',
    editorialSummary: 'Comprehensive 3D web game engine with integrated Havok physics and PBR material pipelines.',
    relatedIds: ['threedotjs', 'webgl', 'webgpu', 'unity'],
  },
  'unity': {
    tier: 'professional',
    editorialSummary: 'Multiplatform real-time 3D engine powering spatial computing, VR, and cross-platform games.',
    relatedIds: ['threedotjs', 'blender', 'babylondotjs'],
  },

  // ─── 03: BACKEND & API FRAMEWORKS ───
  'nodedotjs': {
    tier: 'core',
    editorialSummary: 'Single-threaded non-blocking asynchronous event loop architecture powering modern API services.',
    relatedIds: ['express', 'typescript', 'fastapi', 'prisma', 'nginx'],
  },
  'express': {
    tier: 'professional',
    editorialSummary: 'Minimalist, unopinionated HTTP middleware routing pipeline with proven production reliability.',
    relatedIds: ['nodedotjs', 'typescript', 'trpc', 'nginx'],
  },
  'fastapi': {
    tier: 'core',
    editorialSummary: 'High-throughput asynchronous Python framework with automated OpenAPI validation via Pydantic.',
    relatedIds: ['pydantic', 'postgresql', 'celery', 'redis', 'docker', 'qdrant'],
  },
  'flask': {
    tier: 'ecosystem',
    editorialSummary: 'Micro-framework versatility for rapid ML inference prototyping and lightweight web services.',
    relatedIds: ['fastapi', 'pydantic', 'celery'],
  },
  'springboot': {
    tier: 'professional',
    editorialSummary: 'Enterprise-grade dependency injection, transactional guarantees, and battle-tested JVM stability.',
    relatedIds: ['postgresql', 'mysql', 'docker', 'kafka'],
  },
  'prisma': {
    tier: 'professional',
    editorialSummary: 'End-to-end type-safe ORM generating pristine TypeScript definitions from declarative schemas.',
    relatedIds: ['postgresql', 'mysql', 'typescript', 'drizzle', 'trpc'],
  },
  'drizzle': {
    tier: 'professional',
    editorialSummary: 'Zero-overhead TypeScript SQL dialect mapping directly to native relational query plans.',
    relatedIds: ['postgresql', 'mysql', 'prisma', 'typescript', 'supabase'],
  },
  'trpc': {
    tier: 'professional',
    editorialSummary: 'End-to-end typesafe client-server communication eliminating API code generation steps.',
    relatedIds: ['typescript', 'react', 'nextdotjs', 'prisma'],
  },
  'graphql': {
    tier: 'core',
    editorialSummary: 'Declarative data fetching query language preventing client over-fetching and under-fetching.',
    relatedIds: ['typescript', 'nodedotjs', 'thegraph', 'postgresql'],
  },
  'pydantic': {
    tier: 'professional',
    editorialSummary: 'Rust-accelerated Python data parsing, serialization, and strict runtime type enforcement.',
    relatedIds: ['fastapi', 'langchain', 'llamaindex', 'openai'],
  },
  'nginx': {
    tier: 'professional',
    editorialSummary: 'High-concurrency reverse proxy, SSL termination, and static asset delivery workhorse.',
    relatedIds: ['docker', 'linux', 'nodedotjs', 'express'],
  },

  // ─── 04: DATA, STORAGE & QUEUES ───
  'postgresql': {
    tier: 'core',
    editorialSummary: 'The ACID foundation of enterprise persistence, supporting relational schemas, JSONB, and vector indexes.',
    relatedIds: ['pgvector', 'prisma', 'drizzle', 'supabase', 'redis', 'nodedotjs', 'fastapi'],
  },
  'mysql': {
    tier: 'professional',
    editorialSummary: 'Proven transactional relational storage powering high-volume web application workloads.',
    relatedIds: ['postgresql', 'prisma', 'drizzle', 'redis'],
  },
  'supabase': {
    tier: 'professional',
    editorialSummary: 'Instant Postgres with Row Level Security, auto-generated REST/GraphQL APIs, and real-time streams.',
    relatedIds: ['postgresql', 'pgvector', 'typescript', 'redis'],
  },
  'redis': {
    tier: 'core',
    editorialSummary: 'Sub-millisecond in-memory key-value data structure store for caching, pub/sub, and distributed locks.',
    relatedIds: ['celery', 'rabbitmq', 'postgresql', 'nodedotjs', 'fastapi'],
  },
  'rabbitmq': {
    tier: 'professional',
    editorialSummary: 'Robust AMQP message broker ensuring reliable asynchronous message delivery and routing topology.',
    relatedIds: ['celery', 'redis', 'kafka', 'docker'],
  },
  'celery': {
    tier: 'ecosystem',
    editorialSummary: 'Distributed task queue orchestrating long-running Python background jobs and scheduled tasks.',
    relatedIds: ['redis', 'rabbitmq', 'fastapi', 'flask'],
  },
  'kafka': {
    tier: 'professional',
    editorialSummary: 'Distributed append-only commit log capable of processing millions of streaming events per second.',
    relatedIds: ['rabbitmq', 'kubernetes', 'docker', 'postgresql'],
  },
  'docker': {
    tier: 'core',
    editorialSummary: 'Containerization isolating application runtime dependencies into immutable, portable artifacts.',
    relatedIds: ['kubernetes', 'linux', 'nginx', 'redis', 'postgresql'],
  },
  'kubernetes': {
    tier: 'core',
    editorialSummary: 'Declarative container orchestration managing automated rollouts, scaling, and self-healing clusters.',
    relatedIds: ['docker', 'linux', 'prometheus', 'grafana'],
  },
  'linux': {
    tier: 'professional',
    editorialSummary: 'The operational bedrock of cloud computing, POSIX primitives, and kernel network namespaces.',
    relatedIds: ['docker', 'kubernetes', 'nginx', 'git'],
  },
  'git': {
    tier: 'professional',
    editorialSummary: 'Cryptographic directed acyclic graph tracking source control changes and collaborative history.',
    relatedIds: ['linux', 'docker'],
  },

  // ─── 05: WEB3 & DECENTRALIZED ───
  'solidity': {
    tier: 'core',
    editorialSummary: 'Deterministic EVM smart contract logic enforcing trustless, decentralized economic invariants.',
    relatedIds: ['viem', 'wagmi', 'ethers', 'foundry', 'hardhat', 'erc4337', 'thegraph'],
  },
  'viem': {
    tier: 'professional',
    editorialSummary: 'Ultra-lightweight, modular TypeScript interface for Ethereum with optimized ABI decoding.',
    relatedIds: ['solidity', 'wagmi', 'ethers', 'typescript', 'privy'],
  },
  'wagmi': {
    tier: 'professional',
    editorialSummary: 'Reactive React hooks library simplifying multi-wallet connections and on-chain contract state.',
    relatedIds: ['viem', 'react', 'solidity', 'privy', 'siwe'],
  },
  'ethers': {
    tier: 'professional',
    editorialSummary: 'Complete and compact library for interacting with the Ethereum blockchain ecosystem and crypto wallets.',
    relatedIds: ['solidity', 'viem', 'wagmi', 'hardhat'],
  },
  'foundry': {
    tier: 'professional',
    editorialSummary: 'Blazing fast, portable Solidity development toolkit with native fuzzing and bytecode-level testing.',
    relatedIds: ['solidity', 'hardhat', 'viem'],
  },
  'privy': {
    tier: 'ecosystem',
    editorialSummary: 'Seamless user onboarding infrastructure pairing embedded self-custodial wallets with social auth.',
    relatedIds: ['wagmi', 'viem', 'erc4337', 'siwe'],
  },
  'erc4337': {
    tier: 'professional',
    editorialSummary: 'Account abstraction standard enabling programmable smart accounts, gas sponsorship, and session keys.',
    relatedIds: ['solidity', 'privy', 'viem', 'wagmi'],
  },
  'thegraph': {
    tier: 'professional',
    editorialSummary: 'Decentralized indexing protocol organizing blockchain data for instant GraphQL querying.',
    relatedIds: ['graphql', 'solidity', 'viem', 'ipfs'],
  },
  'ipfs': {
    tier: 'professional',
    editorialSummary: 'Content-addressed, peer-to-peer hypermedia protocol for tamper-proof decentralized data storage.',
    relatedIds: ['thegraph', 'solidity'],
  },
  'siwe': {
    tier: 'ecosystem',
    editorialSummary: 'Sign-In with Ethereum protocol establishing cryptographic authentication via Ethereum accounts.',
    relatedIds: ['wagmi', 'privy', 'viem', 'solidity'],
  },
  'hardhat': {
    tier: 'ecosystem',
    editorialSummary: 'Flexible Ethereum development environment for compiling, debugging, and deploying smart contracts.',
    relatedIds: ['solidity', 'foundry', 'ethers'],
  },

  // ─── 06: AI MODELS & SDKS ───
  ...Object.fromEntries(AI_TOPICS.map(skill => [skill.id, {
    tier: skill.tier,
    editorialSummary: skill.insight,
    relatedIds: skill.note!.related,
  }])),
};

/**
 * Returns the knowledge tier (1 = Core engineering identity, 2 = Production tools, 3 = Ecosystem)
 */
export function getSkillTier(skillId: string): SkillTier {
  const skill = SKILLS_DATA.find((s) => s.id === skillId.toLowerCase());
  if (skill) return skill.tier;
  return SKILL_KNOWLEDGE_MAP[skillId.toLowerCase()]?.tier ?? 'professional';
}

/**
 * Returns related technology IDs for a given skill with deduplication.
 */
const knownIds = new Set(SKILLS_DATA.map(skill => skill.id));
export function getRelatedSkillIds(skillId: string): string[] {
  const raw = SKILL_KNOWLEDGE_MAP[skillId.toLowerCase()]?.relatedIds ?? [];
  const normalizedSelf = skillId.toLowerCase();
  return Array.from(new Set(raw.map((id) => id.toLowerCase()))).filter(
    (id) => id !== normalizedSelf && knownIds.has(id)
  );
}

/**
 * Returns editorial telemetry summary philosophy quote for HUD.
 */
export function getSkillEditorialSummary(skillId: string): string {
  return (
    SKILL_KNOWLEDGE_MAP[skillId.toLowerCase()]?.editorialSummary ??
    'A specialized architectural instrument within the full-stack engineering constellation.'
  );
}
