import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { cards } from '../src/app/catalog/catalog.ts';
// Use Angular's resolved asset list to check readiness even on an offline reload.
// ngsw-config runs again to include the list itself.
const root = new URL('../dist/hola/browser/', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('ngsw.json', root), 'utf8'));
const files = manifest.assetGroups.find((g) => g.name === 'hola').urls;
// Prefetch small groups of intact MP3s. One request per card makes a cold
// service worker installation expensive on high-latency connections.
await mkdir(new URL('audio/', root), { recursive: true });
const ids = Object.keys(cards).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
const clips = {};
const size = 50;
for (let start = 0; start < ids.length; start += size) {
  const group = ids.slice(start, start + size);
  const file = 'audio/' + start / size + '.bin';
  const buffers = await Promise.all(
    group.map((id) => readFile(new URL('../public/audio/' + id + '.mp3', import.meta.url))),
  );
  let offset = 0;
  for (const [i, buffer] of buffers.entries()) {
    clips[group[i]] = ['/' + file, offset, offset + buffer.length];
    offset += buffer.length;
  }
  await writeFile(new URL(file, root), Buffer.concat(buffers));
  files.push('/' + file);
}
await writeFile(new URL('audio/clips.json', root), JSON.stringify(clips));
files.push('/audio/clips.json');
await writeFile(new URL('offline-files.json', root), JSON.stringify(files));
