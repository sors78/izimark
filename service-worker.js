/* IZIMARK offline application shell. Bump CACHE_NAME when the shell changes. */
"use strict";

const CACHE_PREFIX = "izimark-shell-";
const CACHE_NAME = "izimark-shell-v2";
const PRECACHE_URLS = [
  "./index.html",
  "./styles.css",
  "./app.js",
  "./service-worker.js",
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./data/lessons-01-04.js",
  "./data/lessons-05-08.js",
  "./data/lessons-09-12.js",
  "./data/lessons-13-16.js",
  "./data/resources.js",
  "./data/merge-lessons-05-08.js"
];

const OFFLINE_HTML = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#20251f">
  <title>IZIMARK — нет офлайн-копии</title>
  <style>
    *{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#f4f5f2;color:#20231f;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
    main{width:min(520px,100%);padding:30px;border:1px solid #e5e8e1;border-radius:20px;background:#fff}
    .mark{display:grid;width:48px;height:48px;place-items:center;border-radius:14px;background:#c8ed5b;font-weight:900}
    h1{margin:22px 0 10px;font-size:25px}p{color:#687064;line-height:1.65;font-size:14px}a{color:#536b2d;font-weight:700}
  </style>
</head>
<body><main><div class="mark">IZ</div><h1>Офлайн-копия ещё не готова</h1><p>Для первого запуска IZIMARK нужно подключение к интернету. Откройте сайт онлайн и дождитесь загрузки уроков и материалов. После сохранения файлов сайт сможет работать без сети.</p><p><a href="./">Повторить загрузку</a></p></main>
</body></html>`;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const urls = PRECACHE_URLS.map((path) => new URL(path, self.registration.scope).href);
    // A missing file must not prevent the worker from showing the offline-first-visit page.
    await Promise.allSettled(urls.map(async (url) => {
      const response = await fetch(new Request(url, { cache: "reload" }));
      if (!response.ok) throw new Error("Precache failed: " + url);
      await cache.put(url, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const indexUrl = new URL("./index.html", self.registration.scope).href;
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(indexUrl, response.clone());
        }
        return response;
      } catch {
        const cached = await caches.match(indexUrl);
        return cached || new Response(OFFLINE_HTML, {
          status: 503,
          headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
        });
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && new URL(response.url).origin === self.location.origin) {
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      return new Response("IZIMARK: ресурс ещё не сохранён для офлайн-доступа. Подключитесь к интернету и обновите страницу.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
      });
    }
  })());
});
