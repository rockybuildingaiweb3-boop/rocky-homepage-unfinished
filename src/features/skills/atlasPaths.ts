export interface AtlasPath {
  title: string;
  zh: string;
  steps: string[];
}

// A path is a short sequence of ordinary entries. The same topic may be
// visited through a search, a related skill or a Studio return link.
export const ATLAS_PATHS: AtlasPath[] = [
  { title: 'Build a RAG app', zh: '构建检索应用', steps: ['ragflow', 'chunking', 'embeddings', 'hybrid', 'rerank', 'grounded'] },
  { title: 'Train a model', zh: '训练模型', steps: ['split', 'pytorch', 'loss', 'backprop', 'lr', 'earlystop'] },
  { title: 'Ship an agent', zh: '部署智能体', steps: ['tools', 'mcp', 'langgraph', 'approve', 'trace', 'golden'] },
];
