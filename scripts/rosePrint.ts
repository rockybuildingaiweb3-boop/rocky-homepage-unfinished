import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// Same crop and drop coordinates as the master. Keep enough detail for a
// 390 CSS px phone at 2x without transferring the 1600 px original.
const path = 'public/assets/imgs/b612-rose';
const target = path + '-800.webp';
const bytes = await sharp(path + '.webp').resize(800).webp({ quality: 90 }).toBuffer();
if (bytes.length > 45_000) throw Error('Opening print over 45 kB');
if (process.argv.includes('--check')) {
  if (!bytes.equals(await readFile(target))) throw Error('Stale rose print');
} else {
  await writeFile(target, bytes);
}
console.log(target, bytes.length);
