// Captured offline from the shipped MP3s. Drawing a waveform must never
// require downloading or decoding music before the visitor presses play.
export const recordings = [
  {
    id: 'moon', file: 'Clair_de_lune_(Claude_Debussy)_Suite_bergamasque.mp3', seconds: 304,
    title: 'Clair de lune', zh: '月光', credit: 'Claude Debussy', creditZh: '克洛德 · 德彪西',
    score: [5,8,9,8,9,6,7,11,13,16,12,19,9,15,13,17,21,29,32,29,9,9,16,18,18,15,17,12,9,12,11,12,11,12,
      16,19,21,13,20,24,20,11,10,8,8,6,8,9,7,10,11,14,11,12,13,18,14,10,18,9,10,10,8,8,6,7,5,4],
  },
  {
    id: 'boat', file: 'paper-boat.mp3', seconds: 55,
    title: 'Paper Boat', zh: '纸船入暮', credit: 'Piano & harp', creditZh: '钢琴与竖琴',
    score: [17,17,25,16,19,8,11,17,17,19,22,30,15,19,8,22,21,13,9,15,26,17,12,6,16,15,28,15,18,9,22,21,11,9,
      7,6,4,12,12,26,22,18,12,9,19,13,20,20,32,22,20,11,13,16,14,8,16,23,12,8,7,6,4,4,3,3,3,3],
  },
  {
    id: 'stars', file: 'after-midnight.mp3', seconds: 57,
    title: 'After Midnight', zh: '夜半星台', credit: 'Cello & celesta', creditZh: '大提琴与钢片琴',
    score: [3,4,4,4,4,4,4,4,6,7,5,5,5,6,6,5,8,7,8,15,18,19,19,24,32,29,29,17,20,17,18,16,15,11,
      6,7,9,6,8,11,19,20,20,19,17,18,22,24,21,16,19,22,21,17,15,21,20,19,14,18,18,15,11,5,4,4,4,3],
  },
] as const;

export type Recording = typeof recordings[number];
