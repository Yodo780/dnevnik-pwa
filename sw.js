// Service worker для «Дневника тренировок».
// Задача: приложение открывается без интернета и с любого телефона.
// Схема: кэш-при-установке, отдаём из кэша, параллельно обновляем кэш (stale-while-revalidate).
// Меняй VERSION при каждой правке файлов — старый кэш сотрётся сам.

const VERSION = "diary-v18";

const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/icon-167.png",
  "./icons/cat/arms-f.png",
  "./icons/cat/arms-m.png",
  "./icons/cat/legs-f.png",
  "./icons/cat/legs-m.png",
  "./icons/cat/back-f.png",
  "./icons/cat/back-m.png",
  "./icons/cat/core-f.png",
  "./icons/cat/core-m.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(VERSION).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);

      return cached || network;
    })
  );
});
