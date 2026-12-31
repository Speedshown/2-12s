/* The app without a connection. Made by build.mjs: the mark below changes with every version, and that is how a phone learns that there is a new one. */
const OWN = '2-12s-', MARK = '750bbd58adbe85f8', CACHE = OWN + MARK, REST = ['./manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './icon-mask-512.png'];
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
/* GitHub hands out files for some minutes after they were replaced. The old page under the new mark would stay for good: so the page has to be the one this file was made for. */
async function page() {
  const r = await fetch('./index.html?v=' + MARK, { cache: 'reload' }); if (!r.ok) throw new Error('page ' + r.status);
  const b = await r.arrayBuffer(); if (hex(await crypto.subtle.digest('SHA-256', b)).slice(0, 16) !== MARK) throw new Error('not the new page yet');
  return new Response(b, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
self.addEventListener('install', (e) => { e.waitUntil((async () => { const p = await page(), c = await caches.open(CACHE); await c.addAll(REST); await c.put('./index.html', p); await self.skipWaiting(); })()); });
/* Only what this app put there: other apps live at the same address. */
self.addEventListener('activate', (e) => { e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith(OWN) && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()); });
/* From the cache at once. Another app at this address may have emptied it: then from the net, and back into the cache. */
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url), home = new URL('./', self.registration.scope); if (q.method !== 'GET' || u.origin !== home.origin || !u.pathname.startsWith(home.pathname)) return;
  const name = u.pathname.slice(home.pathname.length), main = name === '' || name === 'index.html'; if (!main && !REST.includes('./' + name)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(main ? './index.html' : './' + name); if (hit) return hit;
    if (main) { try { const p = await page(); await c.put('./index.html', p.clone()); c.addAll(REST).catch(() => {}); return p; } catch (x) { return fetch(q); } }
    const r = await fetch(q); if (r.ok) c.put('./' + name, r.clone()); return r;
  })());
});
