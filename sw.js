// Có mạng thì luôn lấy bản mới nhất; mất mạng thì mở bản đã lưu lần trước.
const KHO = 'trang-v1', PHONG = 'phong-chu-v1';
const PAGE = ['./', 'may-chu.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(KHO).then(c => c.addAll(PAGE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => ![KHO, PHONG].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const save = (kho, q, r) => { if (r.ok) { const c = r.clone(); return caches.open(kho).then(k => k.put(q, c)).then(() => r, () => r); } return r; };
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.match(q).then(h => h || fetch(q).then(r => save(PHONG, q, r))));
  else if (u.origin === location.origin) e.respondWith(fetch(q, { cache: 'no-cache' }).then(r => save(KHO, q, r)).catch(() => caches.match(q, { ignoreSearch: true }).then(h => h || (q.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
