// Service worker: يخلي اللعبة تشتغل من غير نت، ويجيب التحديث لوحده.
const CACHE = 'trella-__BUILD__';
const FILES = ["./", "index.html", "style.css", "config.js", "levels.js", "game.js", "update.js", "version.json", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "fonts/cairo-700.woff2", "fonts/cairo-800.woff2", "fonts/cairo-latin-800.woff2", "fonts/lalezar.woff2", "img/buffalo.svg", "img/cab_black.svg", "img/cab_blue.svg", "img/cab_green.svg", "img/cab_red.svg", "img/cab_yellow.svg", "img/car_black.svg", "img/car_blue.svg", "img/car_green.svg", "img/car_orange.svg", "img/car_red.svg", "img/car_silver.svg", "img/car_teal.svg", "img/car_white.svg", "img/car_yellow.svg", "img/foul.svg", "img/horn.mp3", "img/horn.svg", "img/microbus.svg", "img/sayes.svg", "img/tr_box.svg", "img/tr_cars.svg", "img/tr_container.svg", "img/tr_logs.svg", "img/tr_reefer.svg", "img/tr_tank.svg", "img/tuktuk.svg", "img/wheel_3d.svg", "img/wheel_classic.svg", "img/wheel_real.png"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('.apk') || u.pathname.endsWith('.zip')) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((res) => { if (res.ok && u.pathname.endsWith('horn.mp3')) { const c = res.clone(); caches.open(CACHE).then((cc) => cc.put(e.request, c)); } return res; })));
});
