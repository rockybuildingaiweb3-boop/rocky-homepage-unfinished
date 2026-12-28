/** Curatorial captions and project accounts. Outcomes describe what the
 * interface lets a visitor do, without implying adoption or measured impact. */
interface Story {
  caption: string;
  lead: string;
  approach: string;
  outcome: string;
}

export interface PaperObject {
  src: string;
  alt: string;
  altZh: string;
  focus: [number, number];
}

interface BilingualStory {
  object: PaperObject;
  introduction: string;
  en: Story;
  'zh-CN': Story & { category: string; roles: string; summary: string };
}

export const studioStories: Record<string, BilingualStory> = {
  'rocky-blog': {
    object: {
      src: '/assets/imgs/studio/nocturne.webp',
      altZh: '展开的书页化作海浪，托起一艘小纸船。',
      alt: 'A paper boat sails over waves folded from the pages of an open book.',
      focus: [57, 40],
    },
    introduction: 'A journal of code and rainy Saturdays, in English and Chinese.',
    en: {
      caption: 'An open book at the last light of day.',
      lead: 'Where does a rainy Saturday belong in a notebook full of code?',
      approach: 'I publish the text as static HTML with Astro. The reader can start with the first line while React loads the controls for search and the reading shelf.',
      outcome: 'A short essay and a technical guide share a layout. Each translation has its own address, so I can send a reader straight to the version they want.',
    },
    'zh-CN': {
      category: '个人知识库', roles: '创作、技术写作、全栈开发', summary: '工程笔记与随笔',
      caption: '暮色落在一本摊开的书上。',
      lead: '在一本写满代码的笔记里，一个下雨的周六该放在哪一页？',
      approach: '我用 Astro 把正文生成为静态页面。读者已经可以看第一段时，搜索和阅读架等需要交互的部分才交给 React。',
      outcome: '一篇随笔和一份技术指南共用同一套版式。每个译本都有独立地址，分享给朋友时，可以直接打开对方想读的那一版。',
    },
  },
  'aether-protocol': {
    object: {
      src: '/assets/imgs/studio/meridian.webp',
      altZh: '烫金纸环沿着不同的轨迹飞越微缩山峦。',
      alt: 'Rings of gilt paper trace different routes over a miniature mountain range.',
      focus: [52, 30],
    },
    introduction: 'Follow the route of a trade across decentralized markets.',
    en: {
      caption: 'Several orbits, one point of reference.',
      lead: 'A price chart shows a market moving. Which path will a trade take through it?',
      approach: 'The interface puts routing controls beside live liquidity charts. React presents the choices, while Wagmi and Viem connect the selected route to the contract interaction.',
      outcome: 'A trader can compare liquidity across markets and follow a route from the chart through to the transaction.',
    },
    'zh-CN': {
      category: '去中心化架构', roles: '协议设计、前端架构、智能合约集成', summary: '链上交易界面',
      caption: '多条轨道，共用一个参照点。',
      lead: '图表呈现市场的变化。一笔交易又将沿着哪条路径完成？',
      approach: '实时流动性图表和路由选择放在同一视野里。React 呈现可选路径，Wagmi 与 Viem 负责将所选路径接入合约交互。',
      outcome: '交易者可以比较不同市场的流动性，从图表一路追踪到具体的交易操作。',
    },
  },
  'neural-canvas': {
    object: {
      src: '/assets/imgs/studio/resonance.webp',
      altZh: '一只纸折的鸣鸟从留声机中衔起金色的声线。',
      alt: 'A paper songbird carries golden threads of sound from a gramophone.',
      focus: [46, 33],
    },
    introduction: 'Speak into a microphone and watch your voice take shape.',
    en: {
      caption: 'A single note leaves a ribbon on the water.',
      lead: 'What shape does a voice leave in the air?',
      approach: 'The microphone is the instrument. The Web Audio API reads changes in the live signal. Shaders move a field of particles in Three.js in response.',
      outcome: 'A person can play the scene with their voice, watching a sound become a change in motion and light.',
    },
    'zh-CN': {
      category: '生成式视听艺术', roles: '音频编程、着色器开发、交互设计', summary: '空间声音与光影',
      caption: '一个音符，在水面留下光的轨迹。',
      lead: '声音经过空气，会留下怎样的形状？',
      approach: '麦克风就是乐器。Web Audio API 读取实时声音的变化，着色器据此驱动 Three.js 场景中的粒子。',
      outcome: '人声可以直接演奏这幅画。每一次发声，都能在粒子的运动和光线里找到回应。',
    },
  },
  'quantum-vault': {
    object: {
      src: '/assets/imgs/studio/bridges.webp',
      altZh: '悬桥将纸制天文台与远处的塔楼连在一起。',
      alt: 'Suspended bridges link a paper observatory to its outlying towers.',
      focus: [63, 40],
    },
    introduction: 'A live map of how AI agents pass work to one another.',
    en: {
      caption: 'A city drawn by the bridges between its towers.',
      lead: 'When several AI agents share a task, how can you tell who handed work to whom?',
      approach: 'A live graph gives each agent a place and draws the handoffs between them. GraphQL provides a way to ask for the agents and their relationships together.',
      outcome: 'An operator can trace a task through the network and see where agents exchange work.',
    },
    'zh-CN': {
      category: '分布式系统', roles: '系统架构、全栈开发、界面与体验设计', summary: '自主智能体集群',
      caption: '连接塔楼的桥，勾勒出整座城市。',
      lead: '几个智能体共同处理一件任务时，怎样看清工作在谁和谁之间交接？',
      approach: '实时关系图给每个智能体一个位置，再用连线描绘任务交接。通过 GraphQL，界面可以一起查询智能体和它们之间的关系。',
      outcome: '操作者能沿着图中的连线追踪任务，看到智能体在什么地方交换工作。',
    },
  },
  'veritas-identity': {
    object: {
      src: '/assets/imgs/studio/veil.webp',
      altZh: '象牙白的面具沿着一道金缝展开，露出红色的折纸。',
      alt: 'An ivory mask opens into folds of red paper along a golden seam.',
      focus: [51, 49],
    },
    introduction: 'Prove a single fact while keeping other details private.',
    en: {
      caption: 'A fine line of gold reveals only the seam.',
      lead: 'How much of yourself should you have to reveal to prove a single fact?',
      approach: 'The design puts the claim at the centre of the credential flow. Circom describes the conditions to prove, and SnarkJS connects proof handling to the React interface.',
      outcome: 'A person can present a proof of the claim while keeping the underlying personal details private.',
    },
    'zh-CN': {
      category: '隐私身份凭证', roles: '零知识证明研究、前端设计、产品架构', summary: '零知识凭证套件',
      caption: '一道金线，只显露面具的接缝。',
      lead: '为了证明一件事，我们需要透露多少关于自己的信息？',
      approach: '凭证展示围绕待证明的事实展开。Circom 描述证明所需的条件，SnarkJS 将证明的处理流程接入 React 界面。',
      outcome: '持有人可以出示一项事实的证明，同时保留背后的个人信息。',
    },
  },
};

export function studioThumbnail(artwork: PaperObject) {
  return artwork.src.replace('/studio/', '/studio/thumbs/');
}
