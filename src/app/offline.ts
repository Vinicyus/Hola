// A controlling worker can exist before the full set of route and model chunks is cached.
export async function offlineReady() {
  if (!navigator.serviceWorker.controller) return false;
  const scripts = [...document.querySelectorAll('script[src]')].map((el) => el.getAttribute('src'));
  for (const name of await caches.keys()) {
    if (!name.includes(':assets:hola:cache')) continue;
    const cache = await caches.open(name);
    const urls = new Set((await cache.keys()).map((req) => new URL(req.url).pathname));
    if (!scripts.every((s) => urls.has('/' + s))) continue;
    // The production build lists all prefetched paths, including lazy chunks.
    const list = await cache.match('/offline-files.json');
    if (list && ((await list.json()) as string[]).every((path) => urls.has(path))) return true;
  }
  return false;
}
