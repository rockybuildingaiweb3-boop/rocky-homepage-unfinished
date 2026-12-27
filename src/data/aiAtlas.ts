import type { SkillCategory, SkillItem } from './skills';

// Each entry is a technical field note, not a claim about a project or proficiency.
export const AI_CATEGORIES: SkillCategory[] = [
  {"id": "science", "subtitleZh": "从一张原始数据表到可复现的实验", "number": "01", "title": "Python & data", "label": "Data lab", "zh": "数据分析", "subtitle": "From a raw table to a reproducible experiment"},
  {"id": "learning", "subtitleZh": "模型怎样学习，又会在哪些地方出错", "number": "02", "title": "Machine learning", "label": "Learning", "zh": "机器学习", "subtitle": "How a model learns and where it fails"},
  {"id": "transformers", "subtitleZh": "从输入词元到预测概率，中间发生了什么", "number": "03", "title": "Transformer internals", "label": "Networks", "zh": "模型架构", "subtitle": "What happens between tokens and probabilities"},
  {"id": "models", "subtitleZh": "根据任务选择合适的模型和接口", "number": "04", "title": "Models & SDKs", "label": "Models", "zh": "模型与接口", "subtitle": "Choosing a model for a particular task"},
  {"id": "generation", "subtitleZh": "怎样从一条指令得到可用的回答", "number": "05", "title": "Prompting & generation", "label": "Prompts", "zh": "提示与生成", "subtitle": "From instructions to a usable response"},
  {"id": "agents", "subtitleZh": "让模型使用工具，与人协作", "number": "06", "title": "Agent frameworks", "label": "Agents", "zh": "智能体框架", "subtitle": "How models work with tools and people"},
  {"id": "retrieval", "subtitleZh": "如何为一个问题找到可靠的出处", "number": "07", "title": "Retrieval & grounding", "label": "Retrieval", "zh": "检索增强", "subtitle": "How a question finds its sources"},
  {"id": "rag", "subtitleZh": "存储证据，追踪每次检索的结果", "number": "08", "title": "Vector stores & monitoring", "label": "Stores", "zh": "向量库与监测", "subtitle": "Where evidence lives and how systems are observed"},
  {"id": "training", "subtitleZh": "哪些权重在改变，为什么", "number": "09", "title": "Training & adaptation", "label": "Training", "zh": "训练与微调", "subtitle": "Which weights change, and why"},
  {"id": "evaluation", "subtitleZh": "把真实的失败案例变成可重复的测试", "number": "10", "title": "Evaluation & quality", "label": "Evaluation", "zh": "效果评估", "subtitle": "Turning real failures into repeatable tests"},
  {"id": "serving", "subtitleZh": "一次回答需要多长时间，成本有多高", "number": "11", "title": "Inference & serving", "label": "Serving", "zh": "推理部署", "subtitle": "The cost and latency of one answer"},
];

export const AI_TOPICS: SkillItem[] = [
  // Python & data
  {
    id: 'python', name: "Python", categoryId: 'science', categoryNumber: '01',
    brandColor: '#a3c9de', tier: 'core', insight: "Give a notebook experiment a second life as a small, testable Python function. Make its inputs and return type explicit.",
    note: { label: "Python 编程", zh: "把笔记本里跑通的实验写成小函数，明确输入与返回类型，方便在不同数据上重复测试。", related: ["jupyter", "numpy", "pytorch"] },
  },
  {
    id: 'numpy', name: "NumPy", categoryId: 'science', categoryNumber: '01',
    brandColor: '#a3c9de', tier: 'core', insight: "Write the shape beside every array. A mismatched axis can turn a single distance into an entire matrix of distances.",
    note: { label: "数组计算", zh: "写下每个数组的形状。轴对错了，原本只求一个距离的运算可能算出整张距离矩阵。", related: ["python", "pandas", "scipy"] },
  },
  {
    id: 'pandas', name: "pandas", categoryId: 'science', categoryNumber: '01',
    brandColor: '#a3c9de', tier: 'core', insight: "Join events to labels by both entity and time. Inspect a few rows after the join to catch accidental duplicates.",
    note: { label: "数据表", zh: "按对象和时间关联事件与标签。抽查合并后的记录，确认没有意外重复。", related: ["polars", "features", "leakage"] },
  },
  {
    id: 'jupyter', name: "Jupyter", categoryId: 'science', categoryNumber: '01',
    brandColor: '#a3c9de', tier: 'professional', insight: "Restart the kernel and run every cell in order. A result that disappears probably depended on hidden state.",
    note: { label: "交互笔记本", zh: "重启内核，按顺序运行所有单元。消失的结果往往依赖之前残留的状态。", related: ["python", "pandas", "split"] },
  },
  {
    id: 'scipy', name: "SciPy", categoryId: 'science', categoryNumber: '01',
    brandColor: '#a3c9de', tier: 'professional', insight: "Use sparse matrices for word counts. They store the few terms present in a document without reserving space for every missing word.",
    note: { label: "科学计算", zh: "用稀疏矩阵记录词频，只存文档里出现过的词，省去大量零值。", related: ["numpy", "cosine", "confidence"] },
  },
  {
    id: 'sklearn', name: "scikit-learn", categoryId: 'science', categoryNumber: '01',
    brandColor: '#a3c9de', tier: 'professional', insight: "Bundle preprocessing and a baseline model into one pipeline. Each validation fold can then fit its own transformations.",
    note: { label: "机器学习库", zh: "把预处理和基准模型放进同一条流水线，让每一折验证都单独拟合预处理步骤。", related: ["crossval", "features", "trees"] },
  },
  {
    id: 'pytorch', name: "PyTorch", categoryId: 'science', categoryNumber: '01',
    brandColor: '#a3c9de', tier: 'professional', insight: "Train on one tiny batch first. If the loss refuses to fall, check the labels and gradient flow before scaling up.",
    note: { label: "深度学习框架", zh: "先让模型拟合一小批样本。损失迟迟不降时，先查标签和梯度，再扩大训练规模。", related: ["backprop", "gradients", "lora"] },
  },
  {
    id: 'tensorflow', name: "TensorFlow", categoryId: 'science', categoryNumber: '01',
    brandColor: '#a3c9de', tier: 'professional', insight: "Compare a single example before and after export. Keep normalization and input shapes identical in training and serving.",
    note: { label: "张量计算", zh: "用同一个样本对照导出前后的预测，确保训练与服务端的归一化和输入形状一致。", related: ["keras", "batching", "onnx"] },
  },
  {
    id: 'keras', name: "Keras", categoryId: 'science', categoryNumber: '01',
    brandColor: '#a3c9de', tier: 'ecosystem', insight: "Change one layer at a time. Keep the data split and training budget fixed to make comparisons useful.",
    note: { label: "神经网络接口", zh: "每次只改一层，固定数据划分和训练预算，才能比较结构变化的影响。", related: ["tensorflow", "loss", "earlystop"] },
  },
  {
    id: 'polars', name: "Polars", categoryId: 'science', categoryNumber: '01',
    brandColor: '#a3c9de', tier: 'ecosystem', insight: "Plan a lazy query that reads only the needed columns. Inspect its execution plan before loading a large dataset.",
    note: { label: "列式计算", zh: "用惰性查询选出需要的列。读取大数据集前，先检查查询计划。", related: ["pandas", "features", "leakage"] },
  },
  {
    id: 'opencv', name: "OpenCV", categoryId: 'science', categoryNumber: '01',
    brandColor: '#a3c9de', tier: 'ecosystem', insight: "Check color channels with a familiar image. Swapping red and blue can quietly change a vision model’s predictions.",
    note: { label: "计算机视觉", zh: "用一张熟悉的照片检查图像通道。红蓝通道颠倒时，视觉模型的预测可能悄悄改变。", related: ["multimodal", "numpy", "leakage"] },
  },
  // Machine learning
  {
    id: 'split', name: "Data splitting", categoryId: 'learning', categoryNumber: '02',
    brandColor: '#dbb78c', tier: 'core', insight: "Split by the unit that matters. For a new-user prediction, keep all events from the same person on one side of the split.",
    note: { label: "数据划分", zh: "按预测对象划分数据。要预测新用户，就把同一个人的全部记录留在同一组。", related: ["leakage", "crossval", "golden"], aliases: "train test split" },
  },
  {
    id: 'leakage', name: "Data leakage", categoryId: 'learning', categoryNumber: '02',
    brandColor: '#dbb78c', tier: 'core', insight: "A delivery timestamp predicts delays beautifully because it comes from the future. Check what is actually known at prediction time.",
    note: { label: "数据泄漏", zh: "送达时间能准确预测延误，却来自未来。逐项核对做预测时真正能拿到的数据。", related: ["split", "features", "sklearn"] },
  },
  {
    id: 'features', name: "Feature engineering", categoryId: 'learning', categoryNumber: '02',
    brandColor: '#dbb78c', tier: 'core', insight: "Turn a transaction log into a rolling count. End each window before the prediction so the feature only describes the past.",
    note: { label: "特征工程", zh: "把交易记录转成滚动计数。每个窗口都应在预测前结束，让特征只描述过去。", related: ["pandas", "leakage", "sklearn"] },
  },
  {
    id: 'gradients', name: "Gradient descent", categoryId: 'learning', categoryNumber: '02',
    brandColor: '#dbb78c', tier: 'professional', insight: "Use the slope of the loss to update parameters. A step that is too large can carry the model past a useful minimum.",
    note: { label: "梯度下降", zh: "沿损失下降的方向更新参数。步子太大，可能越过合适的低点。", related: ["loss", "backprop", "lr"] },
  },
  {
    id: 'backprop', name: "Backpropagation", categoryId: 'learning', categoryNumber: '02',
    brandColor: '#dbb78c', tier: 'professional', insight: "The chain rule carries a loss signal back through the network. Inspect gradients layer by layer to find where learning stalls.",
    note: { label: "反向传播", zh: "链式法则把损失信号传回网络。逐层检查梯度，找到学习停滞的位置。", related: ["pytorch", "gradients", "loss"] },
  },
  {
    id: 'loss', name: "Loss functions", categoryId: 'learning', categoryNumber: '02',
    brandColor: '#dbb78c', tier: 'professional', insight: "A loss assigns a cost to mistakes. Compare the penalty for a small miss and a large one before choosing a regression loss.",
    note: { label: "损失函数", zh: "损失函数给错误定价。选择回归损失前，先比较小偏差和大偏差各会受到多少惩罚。", related: ["gradients", "classbalance", "precision"] },
  },
  {
    id: 'regularize', name: "Regularization", categoryId: 'learning', categoryNumber: '02',
    brandColor: '#dbb78c', tier: 'professional', insight: "Penalizing large weights can help a model generalize. Tune the penalty on validation data and keep the test set untouched.",
    note: { label: "正则化", zh: "限制过大的权重可能改善泛化。用验证集选择惩罚强度，把测试集留到最后。", related: ["overfit", "dropout", "earlystop"] },
  },
  {
    id: 'overfit', name: "Overfitting", categoryId: 'learning', categoryNumber: '02',
    brandColor: '#dbb78c', tier: 'professional', insight: "Training loss falls while validation loss rises. Look at the examples the model memorized before adding more capacity.",
    note: { label: "过拟合", zh: "训练损失下降，验证损失上升。先看看模型记住了哪些样本，再决定是否增加容量。", related: ["regularize", "split", "earlystop"] },
  },
  {
    id: 'crossval', name: "Cross-validation", categoryId: 'learning', categoryNumber: '02',
    brandColor: '#dbb78c', tier: 'ecosystem', insight: "Rotate which fold is held out and compare the spread of scores. For time series, train on the past and evaluate on later windows.",
    note: { label: "交叉验证", zh: "轮换验证集，比较分数的波动。时间序列要用过去训练，在后续窗口验证。", related: ["split", "sklearn", "confidence"], aliases: "k fold" },
  },
  {
    id: 'classbalance', name: "Class imbalance", categoryId: 'learning', categoryNumber: '02',
    brandColor: '#dbb78c', tier: 'ecosystem', insight: "A classifier can appear accurate by always predicting the common label. Count the rare cases it misses.",
    note: { label: "类别不平衡", zh: "只猜多数类也可能获得很高的准确率。单独统计漏掉的少数类样本。", related: ["recall", "precision", "loss"] },
  },
  {
    id: 'trees', name: "Decision trees", categoryId: 'learning', categoryNumber: '02',
    brandColor: '#dbb78c', tier: 'ecosystem', insight: "Follow one prediction from root to leaf. A deep branch supported by very few examples deserves a closer look.",
    note: { label: "决策树", zh: "从根节点一路追到叶子。若某条很深的分支只靠几个样本支撑，就值得复查。", related: ["features", "overfit", "sklearn"] },
  },
  // Transformer internals
  {
    id: 'tokens', name: "Tokenization", categoryId: 'transformers', categoryNumber: '03',
    brandColor: '#c2bcdd', tier: 'core', insight: "A model reads token IDs. Compare the token cost of the same paragraph in two languages before budgeting a prompt.",
    note: { label: "分词", zh: "模型读取词元编号。给提示词分配预算前，比较同一段话在两种语言里的词元数量。", related: ["embeddings", "context", "sampling"], aliases: "tokenizer 词元" },
  },
  {
    id: 'embeddings', name: "Embeddings", categoryId: 'transformers', categoryNumber: '03',
    brandColor: '#c2bcdd', tier: 'core', insight: "An embedding turns a passage into a vector. Test whether two paraphrases land closer together than two sentences that only share a keyword.",
    note: { label: "向量嵌入", zh: "嵌入模型把段落映射成向量。用同义改写和只有关键词重合的句子，检验距离是否符合语义。", related: ["cosine", "dense", "pgvector"], aliases: "embedding" },
  },
  {
    id: 'attention', name: "Self-attention", categoryId: 'transformers', categoryNumber: '03',
    brandColor: '#c2bcdd', tier: 'core', insight: "Each token forms a query. Scores against other keys determine how strongly their values contribute to its next representation.",
    note: { label: "自注意力", zh: "每个词元发出查询。它与其他键的匹配分数决定对应的值各自贡献多少。", related: ["heads", "causal", "kv"], aliases: "attention qkv" },
  },
  {
    id: 'heads', name: "Multi-head attention", categoryId: 'transformers', categoryNumber: '03',
    brandColor: '#c2bcdd', tier: 'professional', insight: "Several attention heads compute different mixtures of context in parallel. A projection combines their outputs.",
    note: { label: "多头注意力", zh: "不同的注意力头并行提取上下文，再通过投影合并结果。", related: ["attention", "position", "transformer"] },
  },
  {
    id: 'causal', name: "Causal masking", categoryId: 'transformers', categoryNumber: '03',
    brandColor: '#c2bcdd', tier: 'professional', insight: "During next-token training, hide future positions. Otherwise the network could read the answer it is meant to predict.",
    note: { label: "因果掩码", zh: "训练下一个词元预测时遮住未来位置，避免网络提前读到答案。", related: ["attention", "tokens", "pretrain"] },
  },
  {
    id: 'position', name: "Positional encoding", categoryId: 'transformers', categoryNumber: '03',
    brandColor: '#c2bcdd', tier: 'professional', insight: "Order changes meaning. Position information helps a model distinguish “dog bites man” from the same words in reverse.",
    note: { label: "位置编码", zh: "词序决定含义。位置信息让模型有机会区分「人追狗」和「狗追人」。", related: ["attention", "transformer", "context"], aliases: "RoPE 旋转位置编码" },
  },
  {
    id: 'transformer', name: "Transformer", categoryId: 'transformers', categoryNumber: '03',
    brandColor: '#c2bcdd', tier: 'professional', insight: "Trace one token through a block. Attention mixes information across positions and a feed-forward network transforms each position separately.",
    note: { label: "变换器", zh: "跟踪一个词元经过一层的过程。注意力混合不同位置的信息，前馈网络再逐个位置做变换。", related: ["attention", "residual", "norm"], aliases: "transformers" },
  },
  {
    id: 'residual', name: "Residual connections", categoryId: 'transformers', categoryNumber: '03',
    brandColor: '#c2bcdd', tier: 'professional', insight: "Add a block’s input to its transformation. This leaves a direct path for information and gradients across layers.",
    note: { label: "残差连接", zh: "把模块输入加到变换结果上，让信息和梯度多一条跨层直达的路径。", related: ["transformer", "norm", "backprop"] },
  },
  {
    id: 'norm', name: "Layer normalization", categoryId: 'transformers', categoryNumber: '03',
    brandColor: '#c2bcdd', tier: 'ecosystem', insight: "Normalize the features of a token together. Its statistics do not depend on other examples in the batch.",
    note: { label: "层归一化", zh: "对同一词元的特征一起做归一化，统计量不依赖批次里的其他样本。", related: ["transformer", "residual", "gradients"], aliases: "layernorm" },
  },
  {
    id: 'softmax', name: "Softmax", categoryId: 'transformers', categoryNumber: '03',
    brandColor: '#c2bcdd', tier: 'ecosystem', insight: "Softmax turns scores into probabilities that sum to one. Raising a single score redistributes mass across every option.",
    note: { label: "概率归一化", zh: "Softmax 把分数变成总和为一的概率。提高一个选项的分数会改变所有选项的概率。", related: ["sampling", "attention", "loss"] },
  },
  {
    id: 'multimodal', name: "Multimodal inputs", categoryId: 'transformers', categoryNumber: '03',
    brandColor: '#c2bcdd', tier: 'ecosystem', insight: "Pair an image with a question only that image can answer. Swap the image to test whether the reply actually follows visual evidence.",
    note: { label: "多模态输入", zh: "给图片配一个必须看图才能回答的问题，再换一张图，检验回答是否真的跟随视觉证据。", related: ["opencv", "googlegemini", "evalset"], aliases: "vision 视觉" },
  },
  // Models & SDKs
  {
    id: 'openai', name: "OpenAI", categoryId: 'models', categoryNumber: '04',
    brandColor: '#412991', tier: 'core', insight: "Ask for a structured reading list, then check every book against the catalogue. Formatting and factual accuracy need different tests.",
    note: { label: "模型接口", zh: "让模型按指定结构生成书单，再到目录里逐本核对。格式和内容要分开检验。", related: ["structured", "tools", "streaming"] },
  },
  {
    id: 'anthropic', name: "Anthropic", categoryId: 'models', categoryNumber: '04',
    brandColor: '#D97706', tier: 'core', insight: "For a long report, ask Claude to identify the passage behind each conclusion. Test questions from the middle of the report too.",
    note: { label: "Claude 模型", zh: "处理长报告时，让 Claude 标出每条结论的出处。也要测试答案藏在报告中段的问题。", related: ["context", "tools", "evalset"] },
  },
  {
    id: 'googlegemini', name: "Google Gemini", categoryId: 'models', categoryNumber: '04',
    brandColor: '#8E75FF', tier: 'core', insight: "Give Gemini a chart alongside its caption. Check whether a changed value in the chart leads to a different answer.",
    note: { label: "谷歌多模态模型", zh: "把图表和图注一起交给 Gemini。修改图表里的数值，检查回答是否跟着改变。", related: ["multimodal", "structured", "opencv"] },
  },
  {
    id: 'deepseek', name: "DeepSeek", categoryId: 'models', categoryNumber: '04',
    brandColor: '#0EA5E9', tier: 'professional', insight: "Compare candidate models on a fixed set of coding tasks. Run tests on the proposed changes and measure total response time.",
    note: { label: "深度求索", zh: "用固定的编程任务比较候选模型。运行测试验证改动，同时记录完整响应时间。", related: ["routing", "evalset", "latency"] },
  },
  {
    id: 'qwen', name: "Qwen", categoryId: 'models', categoryNumber: '04',
    brandColor: '#6366F1', tier: 'professional', insight: "Test Chinese and English versions of the same request. Check names, numbers and units before comparing style.",
    note: { label: "通义千问", zh: "用同一请求的中英两版测试，先核对人名、数字和单位，再比较表达风格。", related: ["tokens", "evalset", "ollama"] },
  },
  {
    id: 'vercel', name: "Vercel AI SDK", categoryId: 'models', categoryNumber: '04',
    brandColor: '#000000', tier: 'professional', insight: "Render text and tool results as distinct parts of one conversation. Preserve their order when a user reopens the thread.",
    note: { label: "AI 应用开发包", zh: "把文本和工具结果分别渲染。用户重新打开对话时，保留各个片段的原始顺序。", related: ["streaming", "tools", "typescript"] },
  },
  {
    id: 'ollama', name: "Ollama", categoryId: 'models', categoryNumber: '04',
    brandColor: '#FFFFFF', tier: 'professional', insight: "Try a local model against a fixed prompt. Measure the first request separately from requests after the model is in memory.",
    note: { label: "本地推理", zh: "用固定提示测试本地模型。把首次加载和模型已经驻留内存后的请求分开计时。", related: ["quantize", "latency", "context"] },
  },
  {
    id: 'huggingface', name: "Hugging Face", categoryId: 'models', categoryNumber: '04',
    brandColor: '#FFD21E', tier: 'professional', insight: "Record the exact model revision, tokenizer and license when choosing a checkpoint. Keep those details with the evaluation results.",
    note: { label: "模型社区", zh: "选择模型时记录具体版本、分词器和许可协议，并与评测结果一起保存。", related: ["tokens", "pytorch", "sft"] },
  },
  {
    id: 'groq', name: "Groq", categoryId: 'models', categoryNumber: '04',
    brandColor: '#F55036', tier: 'professional', insight: "Time a short chat and a long generation separately. Fast output after the first token can still hide a slow initial response.",
    note: { label: "推理服务", zh: "把简短对话和长文本生成分开计时。生成速度快，也可能在第一个词元前等很久。", related: ["ttft", "throughput", "streaming"] },
  },
  {
    id: 'togetherai', name: "Together AI", categoryId: 'models', categoryNumber: '04',
    brandColor: '#0F172A', tier: 'ecosystem', insight: "Compare hosted models on the same requests. Count retries when estimating the cost of a successful answer.",
    note: { label: "托管模型推理", zh: "用同一批请求比较托管模型。估算每条成功回答的成本时，把重试也算进去。", related: ["routing", "latency", "evalset"] },
  },
  {
    id: 'cohere', name: "Cohere", categoryId: 'models', categoryNumber: '04',
    brandColor: '#39594C', tier: 'ecosystem', insight: "Rerank a shortlist of passages for a real question. Compare the first useful result before and after reranking.",
    note: { label: "语义检索服务", zh: "用真实问题给候选段落重新排序，比较第一个有效结果在重排前后的位置。", related: ["rerank", "embeddings", "hybrid"] },
  },
  // Prompting & generation
  {
    id: 'prompt', name: "Prompt design", categoryId: 'generation', categoryNumber: '05',
    brandColor: '#d9bc91', tier: 'core', insight: "Write down the task, the evidence the model may use and one example of a finished answer. Test an ambiguous request next.",
    note: { label: "提示工程", zh: "写清任务、可用的证据和一个合格答案，再用一条含糊的请求测试。", related: ["fewshot", "structured", "evalset"], aliases: "prompt engineering 提示词" },
  },
  {
    id: 'fewshot', name: "Few-shot examples", categoryId: 'generation', categoryNumber: '05',
    brandColor: '#d9bc91', tier: 'core', insight: "Include a boundary case alongside a typical one. A single counterexample can clarify when a label should change.",
    note: { label: "少样本示例", zh: "在常规示例旁放一个边界案例。一个反例就能帮助说明何时该换标签。", related: ["prompt", "structured", "golden"], aliases: "in context learning" },
  },
  {
    id: 'context', name: "Context windows", categoryId: 'generation', categoryNumber: '05',
    brandColor: '#d9bc91', tier: 'core', insight: "Reserve room for the answer before filling the prompt with history and evidence. Count tool results in the budget too.",
    note: { label: "上下文窗口", zh: "先给答案留出空间，再放入对话历史和证据。工具返回值也要计入预算。", related: ["tokens", "chunking", "compress"] },
  },
  {
    id: 'sampling', name: "Temperature", categoryId: 'generation', categoryNumber: '05',
    brandColor: '#d9bc91', tier: 'professional', insight: "Temperature rescales logits before sampling. Compare several answers to the same prompt to see how the distribution changes.",
    note: { label: "采样温度", zh: "温度在采样前缩放模型输出分数。对同一提示多次采样，观察答案的分布变化。", related: ["softmax", "topp", "evalset"], aliases: "decoding" },
  },
  {
    id: 'topp', name: "Top-p sampling", categoryId: 'generation', categoryNumber: '05',
    brandColor: '#d9bc91', tier: 'professional', insight: "Keep the most likely tokens until their cumulative probability reaches a threshold. The number of candidates adapts at each step.",
    note: { label: "核采样", zh: "按概率从高到低保留词元，直到累计概率达到阈值。每一步的候选数量都会变化。", related: ["sampling", "softmax", "tokens"], aliases: "nucleus sampling" },
  },
  {
    id: 'structured', name: "Structured outputs", categoryId: 'generation', categoryNumber: '05',
    brandColor: '#d9bc91', tier: 'professional', insight: "A schema can require a date field. Check separately that the date is plausible and supported by the source.",
    note: { label: "结构化输出", zh: "模式可以要求返回日期字段。日期是否合理、原文是否支持它，还要另行验证。", related: ["pydantic", "tools", "openai"], aliases: "json schema" },
  },
  {
    id: 'tools', name: "Tool calling", categoryId: 'generation', categoryNumber: '05',
    brandColor: '#d9bc91', tier: 'professional', insight: "Let the model propose a tool and arguments. The application checks permissions and arguments before running the tool.",
    note: { label: "工具调用", zh: "让模型提出工具和参数，由应用检查权限和参数后再执行。", related: ["structured", "mcp", "approve"], aliases: "function calling 函数调用" },
  },
  {
    id: 'streaming', name: "Token streaming", categoryId: 'generation', categoryNumber: '05',
    brandColor: '#d9bc91', tier: 'professional', insight: "Render text as it arrives. Keep partial tool arguments in a buffer until the complete call can be validated.",
    note: { label: "流式响应", zh: "文本到达时就显示。未完成的工具参数先缓存在本地，等调用完整后再校验。", related: ["vercel", "ttft", "structured"], aliases: "stream" },
  },
  {
    id: 'compress', name: "Context compression", categoryId: 'generation', categoryNumber: '05',
    brandColor: '#d9bc91', tier: 'ecosystem', insight: "Summarize an old conversation but keep exact dates, decisions and source references separately. Test what the summary loses.",
    note: { label: "上下文压缩", zh: "压缩旧对话时单独保留日期、决定和出处，再检查摘要遗漏了什么。", related: ["context", "memory", "grounded"] },
  },
  {
    id: 'memory', name: "Agent memory", categoryId: 'generation', categoryNumber: '05',
    brandColor: '#d9bc91', tier: 'ecosystem', insight: "Separate temporary task state from durable preferences. Give saved facts a source and a way to correct them.",
    note: { label: "智能体记忆", zh: "把临时任务状态和长期偏好分开保存。为记忆标明来源，并允许更正。", related: ["langgraph", "compress", "embeddings"] },
  },
  {
    id: 'approve', name: "Human approval", categoryId: 'generation', categoryNumber: '05',
    brandColor: '#d9bc91', tier: 'ecosystem', insight: "Pause before an external action. Show the recipient and exact change, then resume with the reviewed inputs.",
    note: { label: "人工确认", zh: "产生外部影响前暂停，展示对象和具体改动。确认后按审核过的参数继续。", related: ["tools", "langgraph", "trace"], aliases: "human in the loop HITL" },
  },
  // Agent frameworks
  {
    id: 'langchain', name: "LangChain", categoryId: 'agents', categoryNumber: '06',
    brandColor: '#1C3C3C', tier: 'core', insight: "Keep retrieval, prompting and parsing separate. Inspect the output at each boundary when an answer goes wrong.",
    note: { label: "应用编排", zh: "把检索、提示组装和解析拆开。回答出错时，逐步检查每个环节的输出。", related: ["tools", "prompt", "langgraph"] },
  },
  {
    id: 'langgraph', name: "LangGraph", categoryId: 'agents', categoryNumber: '06',
    brandColor: '#00A389', tier: 'core', insight: "Represent a research task as a graph. Save the state before a review so the workflow can resume after a human decision.",
    note: { label: "状态图编排", zh: "把调研任务画成状态图。在审核前保存状态，等人做完决定再从暂停处继续。", related: ["memory", "approve", "tools"] },
  },
  {
    id: 'llamaindex', name: "LlamaIndex", categoryId: 'agents', categoryNumber: '06',
    brandColor: '#8B5CF6', tier: 'core', insight: "Carry file names and section labels from ingestion into the index. A retrieved node can then lead back to its source.",
    note: { label: "文档索引框架", zh: "建索引时保留文件名和章节名，让取出的节点能带读者回到原文。", related: ["llamaparse", "chunking", "ragflow"] },
  },
  {
    id: 'crewai', name: "CrewAI", categoryId: 'agents', categoryNumber: '06',
    brandColor: '#FF4500', tier: 'professional', insight: "Separate research and editing roles. Give each a clear deliverable so the editor can check what evidence arrived.",
    note: { label: "智能体协作", zh: "分开调研与编辑角色，明确每一步要交付什么，让编辑能检查收到了哪些证据。", related: ["tools", "trace", "evalset"] },
  },
  {
    id: 'autogen', name: "AutoGen", categoryId: 'agents', categoryNumber: '06',
    brandColor: '#2563EB', tier: 'professional', insight: "Set a stopping condition for a team conversation. Inspect repeated exchanges to see whether another turn advances the task.",
    note: { label: "多智能体对话", zh: "为多智能体对话设定终止条件。查看重复交流，确认再说一轮能否推进任务。", related: ["trace", "approve", "tools"] },
  },
  {
    id: 'dify', name: "Dify", categoryId: 'agents', categoryNumber: '06',
    brandColor: '#155EEF', tier: 'ecosystem', insight: "Prototype a document workflow visually. Feed the same test cases through it each time a block changes.",
    note: { label: "可视化工作流", zh: "用可视化方式搭建文档流程。每次修改节点都重跑同一批测试问题。", related: ["ragflow", "prompt", "golden"] },
  },
  {
    id: 'coze', name: "Coze", categoryId: 'agents', categoryNumber: '06',
    brandColor: '#4F46E5', tier: 'ecosystem', insight: "Specify the inputs to a workflow before connecting it to a chat. Try a message with one required detail missing.",
    note: { label: "扣子智能体平台", zh: "把工作流接进聊天前，先定义必填输入，再试一条缺少关键信息的消息。", related: ["tools", "approve", "prompt"] },
  },
  {
    id: 'semantickernel', name: "Semantic Kernel", categoryId: 'agents', categoryNumber: '06',
    brandColor: '#7C3AED', tier: 'ecosystem', insight: "Describe a plugin function in terms of the action it performs. Test whether the model distinguishes a lookup from an update.",
    note: { label: "插件编排", zh: "按真实动作描述插件函数。测试模型能否分清查询和修改。", related: ["tools", "structured", "approve"] },
  },
  {
    id: 'mcp', name: "MCP", categoryId: 'agents', categoryNumber: '06',
    brandColor: '#10B981', tier: 'core', insight: "A client can discover tools exposed by a server. Check what each tool can change before making it available to an agent.",
    note: { label: "模型上下文协议", zh: "客户端可以发现服务端提供的工具。把工具交给智能体前，先检查它能改变哪些内容。", related: ["tools", "approve", "structured"], aliases: "model context protocol" },
  },
  {
    id: 'haystack', name: "Haystack", categoryId: 'agents', categoryNumber: '06',
    brandColor: '#22C55E', tier: 'ecosystem', insight: "Connect a retriever to a ranker. Compare candidate lists at both stages to see where a relevant passage disappears.",
    note: { label: "检索流水线", zh: "连接检索器和排序器。对照两阶段的候选列表，找出相关段落在哪一步消失。", related: ["bm25", "hybrid", "rerank"] },
  },
  {
    id: 'langsmith', name: "LangSmith", categoryId: 'agents', categoryNumber: '06',
    brandColor: '#00A389', tier: 'professional', insight: "Inspect a trace from a failed request. Turn the input and expected behavior into a case for the next evaluation run.",
    note: { label: "应用追踪评测", zh: "查看失败请求的调用轨迹，把输入和预期行为变成下一轮评测用例。", related: ["trace", "evalset", "golden"] },
  },
  // Retrieval & grounding
  {
    id: 'ragflow', name: "RAG", categoryId: 'retrieval', categoryNumber: '07',
    brandColor: '#90cabb', tier: 'core', insight: "Retrieve passages before writing a reply. Save the passages alongside the answer so a reader can check its claims.",
    note: { label: "检索增强生成", zh: "先找出相关段落，再生成回答。把引用段落和答案一起保留，方便读者核查。", related: ["chunking", "hybrid", "grounded"], aliases: "retrieval augmented generation" },
  },
  {
    id: 'chunking', name: "Chunking", categoryId: 'retrieval', categoryNumber: '07',
    brandColor: '#90cabb', tier: 'core', insight: "Split a manual at section boundaries. Keep the heading and page number with each piece so a retrieved paragraph still has context.",
    note: { label: "文档切分", zh: "按章节切分手册，让每个片段保留标题和页码。单独取出一段时，仍能知道它在讲什么。", related: ["tokens", "embeddings", "llamaparse"], aliases: "分块 文档分片" },
  },
  {
    id: 'cosine', name: "Cosine similarity", categoryId: 'retrieval', categoryNumber: '07',
    brandColor: '#90cabb', tier: 'core', insight: "Compare two nonzero vectors by the angle between them. Scaling either by a positive factor leaves the score unchanged.",
    note: { label: "余弦相似度", zh: "通过夹角比较两个非零向量。把任一向量放大到正数倍，得分不会变。", related: ["embeddings", "dense", "scipy"] },
  },
  {
    id: 'dense', name: "Dense retrieval", categoryId: 'retrieval', categoryNumber: '07',
    brandColor: '#90cabb', tier: 'professional', insight: "Encode queries and documents in compatible vector spaces. Test paraphrases where the question shares few words with its source.",
    note: { label: "稠密检索", zh: "用相互匹配的向量空间表示问题和文档。测试那些几乎没有共同用词的同义问法。", related: ["embeddings", "hnsw", "hybrid"], aliases: "vector search 向量检索" },
  },
  {
    id: 'hnsw', name: "HNSW", categoryId: 'retrieval', categoryNumber: '07',
    brandColor: '#90cabb', tier: 'professional', insight: "A graph links neighboring vectors at several scales. Compare search time and missed neighbors against exact search on a sample.",
    note: { label: "分层近邻图", zh: "多层图连接不同尺度上的邻近向量。用小样本和精确检索对照，比较耗时和漏掉的邻居。", related: ["dense", "pgvector", "recallk"], aliases: "approximate nearest neighbor ANN" },
  },
  {
    id: 'bm25', name: "BM25", categoryId: 'retrieval', categoryNumber: '07',
    brandColor: '#90cabb', tier: 'professional', insight: "Rank documents by matching terms, accounting for term rarity and document length. Try an exact product code as a test query.",
    note: { label: "关键词检索", zh: "按词项匹配排序，同时考虑词的稀有程度和文档长度。试着用一个完整产品编号查询。", related: ["hybrid", "fusion", "rerank"], aliases: "lexical search sparse" },
  },
  {
    id: 'hybrid', name: "Hybrid search", categoryId: 'retrieval', categoryNumber: '07',
    brandColor: '#90cabb', tier: 'professional', insight: "Search by keywords and meaning in parallel. A model number may favor exact text while a paraphrase benefits from semantic matches.",
    note: { label: "混合检索", zh: "让关键词和语义检索并行工作。型号适合精确匹配，换一种说法的问题则能受益于语义匹配。", related: ["bm25", "dense", "fusion"] },
  },
  {
    id: 'fusion', name: "Rank fusion", categoryId: 'retrieval', categoryNumber: '07',
    brandColor: '#90cabb', tier: 'professional', insight: "Reciprocal rank fusion combines positions from several result lists. It can combine lists whose raw scores use different scales.",
    note: { label: "排名融合", zh: "倒数排名融合使用多份结果中的名次，即使原始分数的尺度不同，也能一起排序。", related: ["hybrid", "bm25", "rerank"], aliases: "RRF reciprocal rank fusion" },
  },
  {
    id: 'rerank', name: "Reranking", categoryId: 'retrieval', categoryNumber: '07',
    brandColor: '#90cabb', tier: 'ecosystem', insight: "Read the query and each shortlisted passage together. Rerank a small candidate set and measure whether good evidence moves up.",
    note: { label: "重排序", zh: "让模型一起阅读问题和候选段落。只对入围结果重新排序，观察好证据是否被排到前面。", related: ["hybrid", "cohere", "mrr"], aliases: "reranker 重排" },
  },
  {
    id: 'grounded', name: "Grounded answers", categoryId: 'retrieval', categoryNumber: '07',
    brandColor: '#90cabb', tier: 'ecosystem', insight: "Attach the exact supporting passage to each factual claim. A citation that merely discusses the topic is insufficient.",
    note: { label: "依据核查", zh: "给每条事实附上直接支持它的段落。只在讨论相同主题的文章里找到关键词还不够。", related: ["ragflow", "abstain", "evalset"], aliases: "grounding faithfulness citation 引用" },
  },
  {
    id: 'abstain', name: "Abstention", categoryId: 'retrieval', categoryNumber: '07',
    brandColor: '#90cabb', tier: 'ecosystem', insight: "Include questions the collection cannot answer. Check whether the system names the missing evidence or invents a detail.",
    note: { label: "拒答策略", zh: "加入资料库里没有答案的问题。检查系统能否指出缺少什么依据，以及是否凭空补充细节。", related: ["grounded", "golden", "recallk"], aliases: "hallucination 幻觉" },
  },
  // Vector stores & monitoring
  {
    id: 'pgvector', name: "pgvector", categoryId: 'rag', categoryNumber: '08',
    brandColor: '#336791', tier: 'core', insight: "Store an embedding beside the row it represents. Filter the allowed rows in SQL and measure recall after indexing.",
    note: { label: "向量扩展", zh: "把向量和对应记录放在一起。用 SQL 限定可见记录，建立索引后再测召回率。", related: ["postgresql", "hnsw", "cosine"] },
  },
  {
    id: 'chroma', name: "Chroma", categoryId: 'rag', categoryNumber: '08',
    brandColor: '#FF6600', tier: 'professional', insight: "Prototype a collection with stable document IDs. Change a document and verify the old passages stop appearing in search.",
    note: { label: "向量集合", zh: "用稳定的文档编号建立集合。更新文档后，检查旧段落是否还会出现在结果中。", related: ["embeddings", "dense", "chunking"] },
  },
  {
    id: 'milvus', name: "Milvus", categoryId: 'rag', categoryNumber: '08',
    brandColor: '#00B4D8', tier: 'professional', insight: "Compare index settings at a fixed query load. Plot recall against the slowest response times you can tolerate.",
    note: { label: "向量数据库", zh: "固定查询负载，比较不同索引设置。把召回率和可容忍的尾延迟放在一起看。", related: ["hnsw", "recallk", "latency"] },
  },
  {
    id: 'weaviate', name: "Weaviate", categoryId: 'rag', categoryNumber: '08',
    brandColor: '#00E699', tier: 'professional', insight: "Try hybrid search on both product numbers and natural questions. Tune the balance using examples of each.",
    note: { label: "混合搜索库", zh: "用产品编号和自然语言问题分别试验混合检索，根据两类样本调整权重。", related: ["hybrid", "bm25", "embeddings"] },
  },
  {
    id: 'qdrant', name: "Qdrant", categoryId: 'rag', categoryNumber: '08',
    brandColor: '#DC2626', tier: 'professional', insight: "Attach document attributes to points. Test selective filters on the same queries used to measure unfiltered recall.",
    note: { label: "向量过滤", zh: "给向量点附上文档属性。用同一批查询比较有无严格筛选条件时的召回率。", related: ["dense", "hnsw", "recallk"] },
  },
  {
    id: 'pinecone', name: "Pinecone", categoryId: 'rag', categoryNumber: '08',
    brandColor: '#000000', tier: 'core', insight: "Keep a record of the embedding model for each index. Rebuild or migrate deliberately when the vector space changes.",
    note: { label: "托管向量库", zh: "给每份索引记录使用的嵌入模型。向量空间改变时，有计划地重建或迁移索引。", related: ["embeddings", "dense", "latency"] },
  },
  {
    id: 'llamaparse', name: "LlamaParse", categoryId: 'rag', categoryNumber: '08',
    brandColor: '#8B5CF6', tier: 'ecosystem', insight: "Inspect a parsed table before indexing it. A detached column heading can change the meaning of every number below it.",
    note: { label: "文档解析", zh: "建索引前检查解析出的表格。一旦列名丢失，下面每个数字都可能被误读。", related: ["unstructured", "chunking", "grounded"] },
  },
  {
    id: 'unstructured', name: "Unstructured", categoryId: 'rag', categoryNumber: '08',
    brandColor: '#0284C7', tier: 'ecosystem', insight: "Separate headings, paragraphs and tables during ingestion. Use those boundaries to keep related text together.",
    note: { label: "非结构化文档", zh: "导入文档时区分标题、段落和表格。切分时利用这些边界，让相关文字留在一起。", related: ["chunking", "llamaparse", "ragflow"] },
  },
  {
    id: 'prometheus', name: "Prometheus", categoryId: 'rag', categoryNumber: '08',
    brandColor: '#E6522C', tier: 'professional', insight: "Collect request counts and latency histograms. Keep user IDs out of metric labels to limit the number of series.",
    note: { label: "指标采集", zh: "采集请求数和延迟直方图。避免把用户编号当成指标标签，让时间序列数量可控。", related: ["latency", "throughput", "grafana"] },
  },
  {
    id: 'grafana', name: "Grafana", categoryId: 'rag', categoryNumber: '08',
    brandColor: '#F46800', tier: 'professional', insight: "Put request volume, first-token delay and error rate on the same timeline. Look for changes that coincide with a release.",
    note: { label: "监控看板", zh: "把请求量、首词元延迟和错误率放在同一时间线上，找出与发布同时发生的变化。", related: ["prometheus", "latency", "ttft"] },
  },
  {
    id: 'sentry', name: "Sentry", categoryId: 'rag', categoryNumber: '08',
    brandColor: '#362D59', tier: 'professional', insight: "Group recurring exceptions by release. Inspect the failing step and keep private prompt content out of error reports.",
    note: { label: "错误追踪", zh: "按版本归集重复异常。定位失败步骤，避免把私人提示内容写入错误报告。", related: ["trace", "golden", "latency"] },
  },
  // Training & adaptation
  {
    id: 'pretrain', name: "Pretraining", categoryId: 'training', categoryNumber: '09',
    brandColor: '#e0b3a2', tier: 'core', insight: "A causal language model learns by predicting subsequent tokens across many documents. Hold some documents out to track generalization.",
    note: { label: "预训练", zh: "因果语言模型在大量文档上学习预测后续词元，留出部分文档检查泛化表现。", related: ["causal", "transformer", "sft"] },
  },
  {
    id: 'sft', name: "Supervised fine-tuning", categoryId: 'training', categoryNumber: '09',
    brandColor: '#e0b3a2', tier: 'core', insight: "Train on examples of the answers you want. Keep a separate set of new requests to test whether the behavior transfers.",
    note: { label: "监督微调", zh: "用理想答案示范希望模型学会的行为。留出一批新请求，检验这种行为能否迁移。", related: ["lora", "dpo", "evalset"], aliases: "SFT fine tuning" },
  },
  {
    id: 'lora', name: "LoRA", categoryId: 'training', categoryNumber: '09',
    brandColor: '#e0b3a2', tier: 'core', insight: "Freeze the original weights and train small pairs of matrices that adjust selected layers. Compare adapter ranks on the same task.",
    note: { label: "低秩适配", zh: "冻结原权重，用成对的小矩阵调整选定的层。固定任务，再比较不同的适配器秩。", related: ["sft", "qlora", "pytorch"], aliases: "low rank adaptation PEFT" },
  },
  {
    id: 'qlora', name: "QLoRA", categoryId: 'training', categoryNumber: '09',
    brandColor: '#e0b3a2', tier: 'professional', insight: "Keep the frozen base model in four-bit form while training LoRA adapters. Measure peak memory as well as task quality.",
    note: { label: "量化低秩适配", zh: "用四位表示保存冻结的基础模型，同时训练 LoRA 适配器。对比任务表现，也记录显存峰值。", related: ["lora", "quantize", "checkpoint"] },
  },
  {
    id: 'dpo', name: "DPO", categoryId: 'training', categoryNumber: '09',
    brandColor: '#e0b3a2', tier: 'professional', insight: "For the same prompt, pair a preferred answer with a rejected one. Inspect disagreements before optimizing the model on those pairs.",
    note: { label: "直接偏好优化", zh: "给同一个提示配一条更受认可和一条被舍弃的回答。用于优化前，先复查标注分歧。", related: ["sft", "preference", "evalset"], aliases: "direct preference optimization" },
  },
  {
    id: 'lr', name: "Learning rate", categoryId: 'training', categoryNumber: '09',
    brandColor: '#e0b3a2', tier: 'professional', insight: "Compare a short run at several step sizes. Instability near the start can be a reason to try a gradual warmup.",
    note: { label: "学习率", zh: "用几个不同步长分别短跑一次。训练初期若不稳定，可以尝试逐步预热学习率。", related: ["gradients", "adam", "loss"], aliases: "warmup" },
  },
  {
    id: 'adam', name: "AdamW", categoryId: 'training', categoryNumber: '09',
    brandColor: '#e0b3a2', tier: 'professional', insight: "AdamW applies weight decay separately from the adaptive gradient update. Record both the learning rate and decay when comparing runs.",
    note: { label: "自适应优化器", zh: "AdamW 将权重衰减与自适应梯度更新分开。比较训练结果时，同时记录学习率和衰减系数。", related: ["gradients", "lr", "regularize"] },
  },
  {
    id: 'dropout', name: "Dropout", categoryId: 'training', categoryNumber: '09',
    brandColor: '#e0b3a2', tier: 'professional', insight: "During training, randomly mask some activations. Switch to evaluation mode for ordinary inference so dropout stops changing the result.",
    note: { label: "随机失活", zh: "训练时随机屏蔽部分激活值。常规推理前切换到评估模式，让随机失活停止干扰预测。", related: ["overfit", "regularize", "pytorch"] },
  },
  {
    id: 'earlystop', name: "Early stopping", categoryId: 'training', categoryNumber: '09',
    brandColor: '#e0b3a2', tier: 'ecosystem', insight: "Keep the best validation checkpoint. Stop after a chosen number of checks without improvement, then restore that checkpoint.",
    note: { label: "早停", zh: "保留验证表现最好的模型。连续若干次检查都没有改善时停止训练，恢复到最佳版本。", related: ["overfit", "crossval", "loss"] },
  },
  {
    id: 'checkpoint', name: "Gradient checkpointing", categoryId: 'training', categoryNumber: '09',
    brandColor: '#e0b3a2', tier: 'ecosystem', insight: "Store fewer intermediate activations in the forward pass. Recompute them during backpropagation to trade compute for memory.",
    note: { label: "梯度检查点", zh: "前向时少保存一部分中间激活值，反向传播时再算一次，用计算时间换显存。", related: ["backprop", "qlora", "mixed"], aliases: "activation checkpointing" },
  },
  {
    id: 'mixed', name: "Mixed precision", categoryId: 'training', categoryNumber: '09',
    brandColor: '#e0b3a2', tier: 'ecosystem', insight: "Use lower precision for suitable operations and higher precision where numerical error accumulates. Compare stability against a reference run.",
    note: { label: "混合精度", zh: "适合的算子用低精度，误差易积累的部分保留高精度。与参考实验比较稳定性。", related: ["pytorch", "checkpoint", "quantize"], aliases: "FP16 BF16 AMP" },
  },
  // Evaluation & quality
  {
    id: 'evalset', name: "Evaluation sets", categoryId: 'evaluation', categoryNumber: '10',
    brandColor: '#b6c7df', tier: 'core', insight: "Sample common tasks, rare requests and cases with no answer. Report scores separately so frequent tasks cannot hide failures.",
    note: { label: "评测集", zh: "把常见任务、罕见请求和无解问题分别抽样、分别计分，避免高频任务掩盖失败。", related: ["golden", "split", "preference"], aliases: "evals 评估集" },
  },
  {
    id: 'golden', name: "Regression tests", categoryId: 'evaluation', categoryNumber: '10',
    brandColor: '#b6c7df', tier: 'core', insight: "Turn a failure into a saved input with a checkable expectation. Replay it after a prompt, model or retrieval change.",
    note: { label: "回归测试", zh: "保存失败输入并写下可核实的预期。提示词、模型或检索逻辑变化后，重放这条样本。", related: ["evalset", "trace", "grounded"], aliases: "golden dataset" },
  },
  {
    id: 'precision', name: "Precision", categoryId: 'evaluation', categoryNumber: '10',
    brandColor: '#b6c7df', tier: 'core', insight: "Of the messages marked as spam, how many really were spam? Inspect the legitimate messages caught by mistake.",
    note: { label: "精确率", zh: "所有被标为垃圾邮件的消息里，真正的垃圾邮件占多少？看看被误拦的正常邮件。", related: ["recall", "f1", "classbalance"], aliases: "查准率" },
  },
  {
    id: 'recall', name: "Recall", categoryId: 'evaluation', categoryNumber: '10',
    brandColor: '#b6c7df', tier: 'professional', insight: "Of all the spam messages, how many did the filter catch? Raising a threshold may leave more spam in the inbox.",
    note: { label: "召回率", zh: "全部垃圾邮件里，过滤器拦下了多少？提高阈值可能让更多垃圾邮件进入收件箱。", related: ["precision", "f1", "recallk"], aliases: "查全率" },
  },
  {
    id: 'f1', name: "F1 score", categoryId: 'evaluation', categoryNumber: '10',
    brandColor: '#b6c7df', tier: 'professional', insight: "The harmonic mean of precision and recall falls when either one is low. Read both numbers alongside the combined score.",
    note: { label: "F1 分数", zh: "F1 是精确率与召回率的调和平均值。任意一项偏低都会拉低分数，所以也要看两项原值。", related: ["precision", "recall", "classbalance"] },
  },
  {
    id: 'recallk', name: "Recall@k", categoryId: 'evaluation', categoryNumber: '10',
    brandColor: '#b6c7df', tier: 'professional', insight: "Of the known relevant passages, what fraction appears in the first k results? Keep k fixed when comparing retrievers.",
    note: { label: "前 k 项召回率", zh: "已知的相关段落中，有多少出现在前 k 个结果里？比较不同检索器时保持 k 一致。", related: ["dense", "rerank", "mrr"], aliases: "recall at k" },
  },
  {
    id: 'mrr', name: "MRR", categoryId: 'evaluation', categoryNumber: '10',
    brandColor: '#b6c7df', tier: 'professional', insight: "Score each query by the reciprocal rank of its first relevant result, using zero for a miss. Average those scores.",
    note: { label: "平均倒数排名", zh: "取第一个相关结果名次的倒数，完全没命中时记零，再对全部查询取平均。", related: ["recallk", "rerank", "hybrid"], aliases: "mean reciprocal rank" },
  },
  {
    id: 'preference', name: "Pairwise review", categoryId: 'evaluation', categoryNumber: '10',
    brandColor: '#b6c7df', tier: 'professional', insight: "Hide model names and alternate answer order. Let reviewers record a tie when neither response is clearly better.",
    note: { label: "成对评审", zh: "隐藏模型名，交替交换答案顺序。两个回答没有明显优劣时，允许评审记录平局。", related: ["dpo", "judge", "evalset"] },
  },
  {
    id: 'judge', name: "Model graders", categoryId: 'evaluation', categoryNumber: '10',
    brandColor: '#b6c7df', tier: 'ecosystem', insight: "Give the grader a rubric and compare its decisions with human reviews. Revisit cases where they disagree most.",
    note: { label: "模型评分", zh: "给评分模型明确的规则，与人工评审逐项对照，优先复查分歧最大的案例。", related: ["preference", "evalset", "golden"], aliases: "LLM as judge" },
  },
  {
    id: 'confidence', name: "Bootstrap intervals", categoryId: 'evaluation', categoryNumber: '10',
    brandColor: '#b6c7df', tier: 'ecosystem', insight: "Resample evaluation examples with replacement and recompute the score. The spread helps describe uncertainty due to sampling.",
    note: { label: "自助法置信区间", zh: "从评测样本里有放回地反复抽样，每次重新计分。分数的分布反映抽样带来的不确定性。", related: ["crossval", "evalset", "scipy"], aliases: "bootstrap confidence intervals" },
  },
  {
    id: 'trace', name: "Tracing", categoryId: 'evaluation', categoryNumber: '10',
    brandColor: '#b6c7df', tier: 'ecosystem', insight: "Trace a failed request through retrieval, model calls and tool results. Record timings and remove sensitive inputs from logs.",
    note: { label: "链路追踪", zh: "沿着检索、模型调用和工具结果追查失败请求。记录每步耗时，日志中去除敏感输入。", related: ["langsmith", "tools", "golden"], aliases: "observability 可观测性" },
  },
  // Inference & serving
  {
    id: 'onnx', name: "ONNX", categoryId: 'serving', categoryNumber: '11',
    brandColor: '#e6c89c', tier: 'core', insight: "Export a model and replay representative inputs. Compare numerical outputs before measuring speed on the target runtime.",
    note: { label: "模型交换", zh: "导出模型后重放有代表性的输入。先比较输出的数值差异，再测试目标环境的速度。", related: ["pytorch", "tensorflow", "quantize"] },
  },
  {
    id: 'mlflow', name: "MLflow", categoryId: 'serving', categoryNumber: '11',
    brandColor: '#e6c89c', tier: 'core', insight: "Log the dataset revision, parameters and metrics together. A comparison is only useful if the runs can be reconstructed.",
    note: { label: "实验追踪", zh: "把数据版本、参数和指标记录在同一次实验里，让比较结果可以复现。", related: ["evalset", "sft", "golden"] },
  },
  {
    id: 'quantize', name: "Quantization", categoryId: 'serving', categoryNumber: '11',
    brandColor: '#e6c89c', tier: 'core', insight: "Represent weights with fewer bits to save memory. Check quality and latency on the actual hardware before adopting a format.",
    note: { label: "量化", zh: "用更少的位数表示权重来节省内存。在目标硬件上核对质量和延迟，再决定采用哪种格式。", related: ["qlora", "mixed", "throughput"], aliases: "INT8 INT4" },
  },
  {
    id: 'batching', name: "Continuous batching", categoryId: 'serving', categoryNumber: '11',
    brandColor: '#e6c89c', tier: 'professional', insight: "When one request finishes, let another join the active batch. Measure the wait for the first token under mixed workloads.",
    note: { label: "连续批处理", zh: "一条请求完成后，让下一条加入正在处理的批次。用长短混合的请求测量首词元等待时间。", related: ["throughput", "ttft", "kv"] },
  },
  {
    id: 'kv', name: "KV cache", categoryId: 'serving', categoryNumber: '11',
    brandColor: '#e6c89c', tier: 'professional', insight: "Reuse keys and values from earlier tokens during decoding. Longer contexts keep more state in memory.",
    note: { label: "键值缓存", zh: "解码时复用前面词元的键和值。上下文越长，通常要保存的状态越多。", related: ["attention", "context", "prefixcache"], aliases: "key value cache KV缓存" },
  },
  {
    id: 'prefixcache', name: "Prefix caching", categoryId: 'serving', categoryNumber: '11',
    brandColor: '#e6c89c', tier: 'professional', insight: "Requests sharing an identical prefix can reuse its computed state on a compatible server. Measure cold and warm requests separately.",
    note: { label: "前缀缓存", zh: "支持复用的服务可以为前缀完全相同的请求复用计算结果。把冷启动和缓存命中分开计时。", related: ["kv", "context", "ttft"] },
  },
  {
    id: 'ttft', name: "Time to first token", categoryId: 'serving', categoryNumber: '11',
    brandColor: '#e6c89c', tier: 'professional', insight: "Measure from sending a request until the first token arrives. Separate queue time from the time spent processing the prompt.",
    note: { label: "首词元延迟", zh: "从发出请求到收到第一个词元计时。把排队时间和处理提示词的时间分开看。", related: ["streaming", "throughput", "batching"], aliases: "TTFT 首字延迟" },
  },
  {
    id: 'throughput', name: "Throughput", categoryId: 'serving', categoryNumber: '11',
    brandColor: '#e6c89c', tier: 'professional', insight: "Count generated tokens per second across all requests. Measure the wait experienced by individual users at the same load.",
    note: { label: "吞吐量", zh: "统计所有请求每秒生成的词元总数，同时测量同一负载下单个用户的等待时间。", related: ["batching", "latency", "prometheus"] },
  },
  {
    id: 'latency', name: "Tail latency", categoryId: 'serving', categoryNumber: '11',
    brandColor: '#e6c89c', tier: 'ecosystem', insight: "At the 95th percentile, about one request in twenty takes longer. Investigate those slow requests even when the median looks healthy.",
    note: { label: "尾延迟", zh: "大约二十分之一的请求耗时高于第 95 百分位。即使中位数正常，也要排查这些慢请求。", related: ["ttft", "throughput", "grafana"], aliases: "p95 p99" },
  },
  {
    id: 'routing', name: "Model routing", categoryId: 'serving', categoryNumber: '11',
    brandColor: '#e6c89c', tier: 'ecosystem', insight: "Send simple requests to a smaller model and escalate harder cases. Compare the policy with a single model on the same test set.",
    note: { label: "模型路由", zh: "简单请求交给小模型，困难案例再升级。用同一评测集和单模型方案比较效果与开销。", related: ["evalset", "latency", "openai"] },
  },
  {
    id: 'speculation', name: "Speculative decoding", categoryId: 'serving', categoryNumber: '11',
    brandColor: '#e6c89c', tier: 'ecosystem', insight: "A draft model proposes several tokens for a target model to verify together. Measure how often the draft is accepted.",
    note: { label: "推测解码", zh: "草稿模型提出多个候选词元，由目标模型一起验证。记录草稿被接受的比例。", related: ["tokens", "throughput", "sampling"], aliases: "speculative sampling" },
  },
];
