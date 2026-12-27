import { readFile, mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { studioStories, studioThumbnail } from '../src/data/studioStories';

// The largest practice reference is 112 CSS pixels. Keep the full plate
// for the gallery, the loupe and the GPU texture.
const check = process.argv.includes('--check');
for (const { object } of Object.values(studioStories)) {
  const target = 'public' + studioThumbnail(object);
  const bytes = await sharp('public' + object.src)
    .resize(224, 224, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 86 }).toBuffer();
  if (bytes.length > 18_000) throw Error('Thumbnail over 18 kB: ' + target);
  if (check) {
    if (!bytes.equals(await readFile(target))) throw Error('Stale thumbnail: ' + target);
  } else {
    await mkdir('public/assets/imgs/studio/thumbs', { recursive: true });
    await writeFile(target, bytes);
  }
  console.log(target, bytes.length);
}
