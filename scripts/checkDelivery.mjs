// Use the same decimal kilobytes as Vite. Run against a clean production build.
import { readFile, readdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const dir = new URL('../dist/assets/', import.meta.url);
const files = await readdir(dir);

async function checkChunk(prefix, maxBytes, maxGzip) {
  const matches = files.filter(file => file.startsWith(prefix + '-') && file.endsWith('.js'));
  assert.equal(matches.length, 1, 'Expected one ' + prefix + ' chunk');
  const bytes = await readFile(new URL(matches[0], dir));
  const compressed = gzipSync(bytes).length;
  console.log(prefix, bytes.length, 'bytes, gzip', compressed);
  assert(bytes.length <= maxBytes && compressed <= maxGzip, 'Over delivery budget: ' + prefix);
  return bytes;
}

const entry = await checkChunk('index', 550_000, 192_000);
const stage = await checkChunk('LivingOrbitStage', 450_000, 150_000);
await checkChunk('three.module', 750_000, 195_000);

const source = new URL('../node_modules/tech-stack-icons/icons.json', import.meta.url);
const mark = JSON.parse(await readFile(source, 'utf8')).linux.svg.dark;
const fingerprint = createHash('sha256').update(mark).digest('hex').slice(0, 12);
const file = 'linux-' + fingerprint + '.svg';
assert.equal(await readFile(new URL(file, dir), 'utf8'), mark, 'Linux mark changed');
assert(!entry.includes(mark) && !stage.includes(mark) && entry.includes(file) && stage.includes(file), 'Expected an external Linux mark');
for (const name of ['bridges', 'meridian', 'nocturne', 'resonance', 'veil']) {
  const thumb = await readFile(new URL('imgs/studio/thumbs/' + name + '.webp', dir));
  assert(thumb.length <= 18_000 && thumb.toString('ascii', 8, 12) === 'WEBP', 'Bad thumbnail: ' + name);
}
console.log('Verified the original SVG and five compact work references');

// Jackets are selected by recording ID at runtime. A missing print would
// otherwise be invisible to the bundler and silently show the line engraving.
for (const [print, width, height, limit] of [
  ['frontispiece', 1000, 1500, 230_000],
  ['wax', 212, 212, 24_000],
  ...['moon', 'boat', 'stars'].map(id => [id, 760, 760, 215_000]),
]) {
  const file = 'imgs/editions/' + print + '.webp';
  const data = await readFile(new URL(file, dir));
  const image = await sharp(data).metadata();
  assert.equal(image.format, 'webp', file);
  assert(image.width === width && image.height === height, 'Unexpected dimensions: ' + file);
  if (print === 'wax') assert(image.hasAlpha, 'The seal needs a transparent edge');
  assert(data.length <= limit, 'Oversized print: ' + file);
}
console.log('Verified the five letter and listening room prints');

for (const [file, width, height, limit] of [
  ['b612-rose-800.webp', 800, 900, 45_000],
  ['garden-estuary-portrait.avif', 852, 1846, 135_000],
]) {
  const data = await readFile(new URL('imgs/' + file, dir));
  const image = await sharp(data).metadata();
  assert.equal(image.format, file.endsWith('.avif') ? 'heif' : 'webp', file);
  assert(image.width === width && image.height === height, 'Unexpected crop: ' + file);
  assert(data.length <= limit, 'Oversized print: ' + file);
}
console.log('Verified the smaller rose and the portrait watercolour');
