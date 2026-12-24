const cacheName = "rockfall-log-v62-field-first-67";
const assets = [
  "./",
  "./index.html",
  "./recovery.html",
  "./styles.css?v=62-field-first-51",
  "./app.js?v=62-field-first-60",
  "./patch-v41.js?v=62-field-first-37",
  "./tutorial.js?v=62-field-first-10",
  "./camera-trial.js?v=62-field-first-2",
  "./gps-trial.js?v=62-field-first-2",
  "./manifest.webmanifest",
  "./icon.svg",
  "./pdf.min.js",
  "./pdf.worker.min.js",
  "./templates/template-tousa-tenki.xlsx",
  "./tutorial/practice-map.pdf"
];

// Androidアプリ(Capacitor)は https://localhost から端末内の資材を直接読む。キャッシュ優先の配信は
// 更新後の最初の起動で旧版を表示させるだけなので、アプリ内では旧キャッシュを消して自身を登録解除する。
const isAndroidAppOrigin = self.location.protocol === "https:" && self.location.hostname === "localhost";

if (isAndroidAppOrigin) {
  self.addEventListener("install", () => self.skipWaiting());
  self.addEventListener("activate", (event) => {
    event.waitUntil((async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      // 表示中の画面を旧Service Workerから引き取ってから登録解除する(navigateは制御中の画面にしか使えない)。
      await self.clients.claim();
      await self.registration.unregister();
      // 旧キャッシュで表示中の画面だけ再読込する。消す物がなければ再読込しない(再読込の繰り返し防止)。
      if (!keys.length) return;
      const windows = await self.clients.matchAll({ type: "window" });
      await Promise.all(windows.map((client) => client.navigate(client.url).catch(() => null)));
    })());
  });
} else {
  self.addEventListener("install", (event) => {
    self.skipWaiting();
    event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(assets)));
  });

  self.addEventListener("activate", (event) => {
    event.waitUntil(
      caches.keys()
        .then((keys) => Promise.all(keys.filter((key) => key !== cacheName).map((key) => caches.delete(key))))
        .then(() => self.clients.claim())
    );
  });

  self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request))
    );
  });
}
