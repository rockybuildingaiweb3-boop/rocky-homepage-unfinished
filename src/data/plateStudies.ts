// Coordinates are in the square proof's 224-unit space, shared with the full print.
interface PlateStudy {
  x: number;
  y: number;
  leader: string;
  en: string;
  'zh-CN': string;
}

export const plateStudies: Record<string, PlateStudy> = {
  'rocky-blog': {
    x: 125, y: 80, leader: 'M193 44H169L125 80',
    en: 'One page slips out of the binding. Folded twice, it sails over the rest.',
    'zh-CN': '一页纸从书脊悄悄溜走，折了两折，驶过余下的书页。',
  },
  'aether-protocol': {
    x: 168, y: 83, leader: 'M210 41H195L168 83',
    en: 'Follow the gold band behind the moon. It comes back as a horizon.',
    'zh-CN': '沿着金环绕到月亮背后，再看它从群山间升起，成了一道地平线。',
  },
  'neural-canvas': {
    x: 139, y: 144, leader: 'M40 115H82L139 144',
    en: 'A needle barely touches the groove. A bird carries the line away.',
    'zh-CN': '唱针轻轻落进刻纹，纸鸟衔走了那根细得几乎看不见的金线。',
  },
  'quantum-vault': {
    x: 183, y: 73, leader: 'M212 27H200L183 73',
    en: 'A bridge as thin as a pencil stroke holds two islands of paper together.',
    'zh-CN': '桥细得像铅笔轻轻划过的一笔，却把两座纸上的孤岛连了起来。',
  },
  'veritas-identity': {
    x: 129, y: 104, leader: 'M207 164H180L129 104',
    en: 'At the gold seam, the smooth cheek of the mask breaks into crimson folds.',
    'zh-CN': '顺着金缝往下，面具光洁的侧脸在这里散开，折出层层深红。',
  },
};
