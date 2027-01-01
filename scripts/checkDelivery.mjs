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

const entry = await checkChunk('index', 465_000, 158_000);
const catalogue = await checkChunk('SkillCatalogue', 5_000, 2_500);
const practice = await checkChunk('PracticeSpread', 102_000, 40_000);
await checkChunk('ListeningRoom', 12_000, 4_500);
await checkChunk('plateStudies', 4_000, 2_000);
await checkChunk('StudioRenderer', 12_000, 4_000);
const stage = await checkChunk('LivingOrbitStage', 450_000, 150_000);
await checkChunk('three.module', 750_000, 195_000);

// Never fetch both variants when skipping before the main bundle arrives.
const html = await readFile(new URL('../index.html', dir), 'utf8');
// Direct links can accept a query while the main module is still downloading.
const sheet = html.match(/<dialog id="atlas-sheet"[\s\S]*?<\/dialog>/)?.[0];
assert.equal(sheet?.match(/<input type="search"/g)?.length, 1, 'Missing native skill search');
assert(sheet.includes('autofocus') && sheet.includes('enterkeyhint="search"'), 'Check keyboard handoff');
assert(html.includes('id="atlas-curtain"') && html.includes('sheet.showModal()'), 'Missing early index trigger');
const direct = html.match(/if \(location[.]hash === '#skills'\)\s*\{([\s\S]*?)document[.]head[.]append\(link\)/)?.[1];
assert(direct?.includes('modulepreload'), 'Missing #skills preload');
assert(html.indexOf(direct) < html.indexOf('/assets/index-'), 'Skill preload must precede the production stylesheet');
for (const prefix of ['SkillCatalogue', 'PracticeSpread', 'LivingOrbitStage']) {
  const name = files.find(file => file.startsWith(prefix + '-') && file.endsWith('.js'));
  assert.equal(direct.includes('assets/' + name), prefix !== 'LivingOrbitStage', 'Unexpected #skills dependency: ' + prefix);
}

const lake = await readFile(new URL('../src/components/sections/GardenLake.tsx', import.meta.url), 'utf8');
for (const attribute of ['imageSizes', 'imageSrcset']) {
  const value = html.match(new RegExp('reflection[.]' + attribute + " = '([^']+)'"))?.[1];
  assert(value && lake.includes(value), 'GardenLake preload drift: ' + attribute);
}

const source = new URL('../node_modules/tech-stack-icons/icons.json', import.meta.url);
const mark = JSON.parse(await readFile(source, 'utf8')).linux.svg.dark;
const fingerprint = createHash('sha256').update(mark).digest('hex').slice(0, 12);
const file = 'linux-' + fingerprint + '.svg';
assert.equal(await readFile(new URL(file, dir), 'utf8'), mark, 'Linux mark changed');
assert([entry, catalogue, practice, stage].every(chunk => !chunk.includes(mark)) && !entry.includes(file) && practice.includes(file) && stage.includes(file), 'Expected an external Linux mark');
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
