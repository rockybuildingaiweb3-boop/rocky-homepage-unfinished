// A profile describes areas of practice. Only explicit project links point to
// past work. The reference index remains independent of these selections.
export interface PracticeEntry {
  title: string;
  cn: string;
  en: string;
  zh: string;
  skills: string[];
  aliases?: string;
}
export interface Practice {
  id: string;
  name: string;
  label: string;
  cn: string;
  intro: string;
  introZh: string;
  project?: string;
  entries: PracticeEntry[];
}
const item = (title: string, cn: string, en: string, zh: string, skills: string[] = [], aliases?: string): PracticeEntry =>
  ({ title, cn, en, zh, skills, aliases });

export const PRACTICE: Practice[] = [
  {
    id: 'interfaces', label: 'Frontend', name: 'Frontend', cn: '前端工程',
    intro: 'I build interfaces that remember where you left off, from a paragraph in a journal to a point in a 3D scene.',
    introZh: '我关心界面能否记住人的位置。从一篇文章里的段落，到三维场景里的观察点，都应该可以原路返回。',
    project: 'rocky-blog',
    entries: [
      item('Component design', '组件与状态', 'In this gallery the selected work, reading language and scroll position travel together. Return from a skill and the same passage is still in view.', '作品、阅读语言和滚动位置共同构成画廊的阅读状态。从技能页返回时，刚才读到的段落仍在眼前。', ['react','typescript','nextdotjs']),
      item('Motion & rendering', '动效与渲染', 'Map a drag to the position of a work. Let the movement settle after release and offer a still composition for readers who prefer less motion.', '把画作位置与拖动距离对应起来。松手后自然停稳，为偏好减少动态效果的访客保留静态构图。', ['framer','threedotjs','webgl']),
      item('Accessible interaction', '无障碍交互', 'Focus should follow the story. A keyboard reader can open a project, visit a technology and return to the original link.', '焦点跟随阅读顺序。键盘用户可以打开项目、查看技术，再回到刚才的链接。', ['html5','javascript']),
      item('Web performance', '页面性能', 'The gallery and the opening have different deadlines. Load the orbit as the visitor approaches Skills so the first screen has less to download.', '开场与星图的加载时机不同。访客接近技能章节时再请求轨道模块，减少首屏下载量。', ['vite','react']),
    ],
  },
  {
    id: 'services', label: 'Backend', name: 'Backend', cn: '后端工程',
    intro: 'I work across the boundary between an interface, the service behind it and the data they share.',
    introZh: '从界面需要的数据出发，梳理服务接口、持久化与异步任务之间的边界。',
    project: 'quantum-vault',
    entries: [
      item('API design', '接口设计', 'For a live task view, define one response for each state. A failed task needs a reason and a clear indication of whether it can be retried.', '为实时任务面板定义各状态的响应结构。任务失败时，界面要能拿到原因并判断能否重试。', ['graphql','nodedotjs','fastapi']),
      item('Data modelling', '数据建模', 'Separate a task from its attempts. A retry gets a new record while the original request keeps its identity.', '区分任务和每次执行。重试产生新的执行记录，原始请求仍能通过同一个标识追踪。', ['postgresql','prisma','redis']),
      item('Queues & recovery', '队列与恢复', 'When a worker times out, a queue can deliver the job again. A stable operation key helps avoid repeating the effect.', '工作进程超时后，队列可能再次投递任务。稳定的操作标识有助于避免重复执行。', ['rabbitmq','celery','kafka']),
      item('Deployment', '部署与运行', 'Package the service with its dependencies. Check startup, health and rollback separately before changing traffic.', '把服务和依赖一起打包。切换流量前，分别核对启动、健康检查与回滚路径。', ['docker','linux','nginx']),
    ],
  },
  {
    id: 'agent-work', label: 'Agents', name: 'AI agents', cn: '智能体工程',
    intro: 'I design around the handoff between a model, its tools and the person responsible for a decision.',
    introZh: '我关注模型、工具和决策者如何交接任务，以及人怎样看清每一步发生了什么。',
    project: 'quantum-vault',
    entries: [
      item('Orchestration', '任务编排', 'In Sovereign Nexus, the live graph makes a handoff visible. Follow a task between agents to find where its progress stopped.', '在 Sovereign Nexus 中，实时关系图把智能体之间的交接过程呈现出来，便于沿任务路径找出停顿的位置。', ['python','langgraph','trace']),
      item('Retrieval', '检索增强', 'For a question about a long document, retrieve the passage and its heading together. Keep a link to the source beside the answer.', '长文问答时，把段落与所属标题一起检索出来。在回答旁保留原文入口。', ['ragflow','embeddings','rerank']),
      item('Tools & approval', '工具与授权', 'Describe the allowed action and validate its inputs. Pause for confirmation before an agent makes a consequential change.', '明确允许的操作并校验参数。智能体执行有实际影响的变更前，先停下来请求确认。', ['tools','mcp','approve']),
      item('Evaluation', '评测与回归', 'Save a failed request with its expected result. Replay it whenever a prompt, model or tool changes.', '记录失败请求及预期结果。提示、模型或工具变化后，重放这些案例。', ['evalset','golden','trace']),
    ],
  },
  {
    id: 'delivery', label: 'FDE', name: 'Forward deployed engineering', cn: '现场交付工程',
    intro: 'My approach to an unfamiliar workflow starts with the person doing the work and ends with a handover they can repeat.',
    introZh: '面对陌生业务，我会先看使用者怎样完成工作，再把方案做成对方能独立复现和接手的流程。',
    entries: [
      item('Discovery', '需求澄清', 'Ask an operator to walk through one real exception. Record the input, the decision and how they know the task is complete.', '请使用者走一遍真实的异常案例，记录输入、判断依据，以及怎样算完成。', [], 'requirements'),
      item('Prototype', '原型验证', 'Build the shortest path through one task. Put a real input in front of the person who will use it and watch what still needs explaining.', '选一个任务做出最短闭环，用实际样例请使用者操作，观察哪些步骤仍需要解释。', ['react','python']),
      item('Integration', '系统集成', 'Map field names, permissions and failure states across systems. Test a missing record as carefully as a successful lookup.', '对齐系统之间的字段、权限和异常状态。查不到记录与查到记录两种情况都要测试。', ['graphql','pydantic']),
      item('Handover', '交付与复盘', 'Agree on acceptance examples, write a short recovery guide and let the next operator rehearse a failed run.', '约定验收样例，编写简短的恢复步骤，请接手的人演练一次失败后的处理流程。', ['git','grafana']),
    ],
  },
  {
    id: 'coding', label: 'AI tools', name: 'AI tools', cn: 'AI 开发工具',
    intro: 'I use coding agents to explore a codebase, test a change and review what actually shipped.',
    introZh: '我用编码智能体阅读代码库、试验修改，再对照实际页面和改动记录复核结果。',
    entries: [
      item('Codex', 'Codex', 'Start with one observable change. Trace the components involved, inspect the diff and test the result on desktop and mobile.', '从一个可观察的改动出发，追踪涉及的组件，检查差异，再分别验证桌面和手机界面。', ['git','typescript'], 'OpenAI Codex'),
      item('Claude Code', 'Claude Code', 'For a change that spans several files, map the callers first. Review the proposed edits against the parts that must stay compatible.', '涉及多个文件时，先梳理调用关系。对照必须保留的接口和行为，逐段检查修改。', ['git','javascript'], 'CC Anthropic'),
      item('Google Antigravity', 'Google Antigravity', 'Turn an interaction into a small test script. Compare the intended sequence with the rendered page, including the return journey.', '把交互拆成一段可复现的操作，逐步对照页面结果，连返回路径一起检查。', ['html5','vite'], 'agy'),
      item('Review & verification', '审查与验证', 'Read the changes, run the checks, then try a path the initial request overlooked. A passing build still leaves room for a broken interaction.', '读差异、跑测试，再试一条原始需求没有提到的路径。构建通过后，仍要亲自检查交互。', ['git','golden']),
    ],
  },
  {
    id: 'cs', label: 'Foundations', name: 'Foundations', cn: '计算机基础',
    intro: 'The questions I return to are often small. Where does time go, what state survives, and what happens when a request fails?',
    introZh: '排查系统问题时，我常从三个问题入手。时间花在哪里，哪些状态得以保留，请求失败后会发生什么？',
    entries: [
      item('Algorithms & structures', '算法与数据结构', 'A graph represents relationships well. An index keyed by skill ID lets the renderer find a neighbour without scanning the whole collection.', '图适合表达关系。按技能标识建立索引，渲染器查找邻居时就不需要遍历整个集合。', ['typescript','python']),
      item('Networks', '计算机网络', 'Follow a request from DNS lookup to the first byte. Separate connection time, service time and the cost of transferring the response.', '从 DNS 查询追到首字节返回，分开观察连接耗时、服务处理时间和传输开销。', ['nginx','latency'], 'HTTP TCP DNS'),
      item('Operating systems', '操作系统', 'A slow process may be waiting for a file or socket. Check CPU, memory and I/O before changing concurrency.', '进程变慢可能是因为在等待文件或网络。调整并发前先检查处理器、内存和输入输出。', ['linux','docker']),
      item('Databases', '数据库原理', 'Transactions protect changes that belong together. Indexes trade storage and write cost for faster access along a chosen path.', '事务保护需要一同完成的变更。索引用存储和写入开销换取特定查询路径的速度。', ['postgresql','mysql'], 'SQL'),
      item('Mathematics for AI', 'AI 数学基础', 'Vectors describe similarity, probabilities express uncertainty and a gradient gives a direction for a small parameter update.', '用向量描述相似度，用概率表达不确定性，通过梯度判断参数微调的方向。', ['cosine','gradients','softmax']),
    ],
  },
  {
    id: 'languages', label: 'Languages', name: 'Languages', cn: '语言能力',
    intro: 'Chinese, English and Japanese are my stronger languages. I also have a basic command of four others.',
    introZh: '中文、英语和日语是我更有把握的三门语言。德语、法语、西班牙语和俄语具备基础水平。',
    project: 'rocky-blog',
    entries: [
      item('中文', '中文', 'I write in Chinese about software and everyday life. The journal brings those two threads together.', '我用中文写软件开发，也写日常生活。博客收录了这两类文章。', [], 'Chinese Mandarin'),
      item('English', '英语', 'I use English to introduce my projects, explain technical decisions and document my work.', '我用英语介绍项目、解释技术选择和编写文档。', [], 'English'),
      item('日本語', '日语', 'Japanese is also one of my three stronger languages.', '日语也是我较熟悉的三门语言之一。', [], 'Japanese'),
      item('Deutsch', '德语', 'Basic German.', '德语基础。', [], 'German'),
      item('Français', '法语', 'Basic French.', '法语基础。', [], 'French'),
      item('Español', '西班牙语', 'Basic Spanish.', '西班牙语基础。', [], 'Spanish 西语'),
      item('Русский', '俄语', 'Basic Russian.', '俄语基础。', [], 'Russian'),
    ],
  },
  {
    id: 'finance', label: 'Finance', name: 'Finance', cn: '金融学基础',
    intro: 'I studied finance at university. That background shapes how I approach market data and the design of trading interfaces.',
    introZh: '我在大学阶段学过金融学。这段学习经历影响了我理解市场数据和设计交易界面的方式。',
    project: 'aether-protocol',
    entries: [
      item('Market data', '市场数据', 'When comparing two charts, I first look for the time range, unit and data source. Those details belong close to the figures.', '比较两张图表时，我先看时间区间、单位和数据来源。这些信息应该紧贴数字呈现。', ['pandas','python']),
      item('Liquidity', '流动性', 'Aether places the liquidity view next to the route selector so the connection between the chart and the next action stays visible.', 'Aether 把流动性视图放在路径选择旁，让人从图表追踪到接下来的操作。', ['react','viem']),
      item('Transaction flow', '交易流程', 'Separate a quote, a user confirmation and the final transaction state so the interface makes each stage clear.', '把报价、用户确认和最终交易状态分开展示，清楚呈现操作进行到了哪一步。', ['wagmi','typescript']),
    ],
  },
];

export function searchPractice(query: string) {
  const key = query.trim().normalize('NFKC').toLowerCase();
  const results = PRACTICE.flatMap(practice => {
    const match = [practice.name, practice.label, practice.cn].some(s => s.toLowerCase().includes(key));
    return practice.entries.flatMap((entry, index) => match ||
      [entry.title, entry.cn, entry.aliases].some(s => s?.toLowerCase().includes(key))
      ? [{ practice, entry, index }] : []);
  });
  const exact = results.filter(({ entry }) =>
    [entry.title, entry.cn, ...(entry.aliases?.split(' ') ?? [])].some(s => s.toLowerCase() === key));
  return exact.length ? exact : results;
}
