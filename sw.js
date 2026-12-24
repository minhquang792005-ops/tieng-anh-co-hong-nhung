// Có mạng thì lấy bản mới nhất. Mạng yếu quá vài giây hoặc mất mạng thì mở bản đã lưu, bản mới dùng cho lần sau.
const KHO = 'trang-v1', PHONG = 'phong-chu-v1';
const PAGE = ['./', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(KHO).then(c => c.addAll(PAGE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => ![KHO, PHONG].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const cat = (kho, q, r) => { const c = r.clone(); return caches.open(kho).then(k => k.put(q, c)).catch(() => {}); };
// Chưa có bản lưu: trả lời ngay khi mạng bắt đầu gửi, vừa tải vừa cất.
const lanDau = (e, kho, q, o) => fetch(q, o).then(r => { if (r.ok) e.waitUntil(cat(kho, q, r)); return r; });
// Đã gặp mạng yếu thì trong một phút tới mở thẳng bản lưu, không bắt em chờ lại ở từng tệp.
let yeu = 0;
async function trang(e, q) {
  const h = await caches.match(q, { ignoreSearch: true });
  const luu = h && h.clone();
  if (!h) return lanDau(e, KHO, q, { cache: 'no-cache' }).catch(async () => (q.mode === 'navigate' && await caches.match('./')) || Response.error());
  let xong = false; const dangYeu = Date.now() - yeu < 6e4;
  const moi = fetch(q, { cache: 'no-cache' }).then(async r => { if (!r.ok) return h; await cat(KHO, q, r); xong = true; yeu = 0; return r; }).catch(() => h);
  e.waitUntil(moi);
  return Promise.race([moi, new Promise(x => setTimeout(() => { if (!xong && !dangYeu) yeu = Date.now(); x(luu); }, dangYeu ? 0 : /bin$/.test(q.url) ? 6000 : 3000))]);
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || q.headers.has('range')) return;
  // Phông chữ đổi thì đổi tên tệp, nên đã có bản lưu là dùng luôn.
  if (u.origin === location.origin && /woff2$/.test(u.pathname)) e.respondWith(caches.match(q).then(h => h || lanDau(e, PHONG, q)));
  else if (u.origin === location.origin) e.respondWith(trang(e, q));
});
