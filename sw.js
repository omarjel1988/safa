/* يحفظ ملفات التطبيق في الجهاز ليفتح دون اتصال */
var V = 'safa-v249';
var FILES = ['./', './index.html', './shell.html', './core.js', './loader.js', './icon-180.png', './icon-192.png', './icon-512.png', './manifest.json',
  './js/main.js', './js/supledger.js', './js/purchase.js', './js/sales.js', './js/home.js', './js/tools.js', './js/layout.js', './js/device.js', './js/more.js',
  './ghadaq/', './ghadaq/index.html', './ghadaq/shell.html', './ghadaq/manifest.json', './ghadaq/icon-180.png', './ghadaq/icon-192.png', './ghadaq/icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return Promise.all(FILES.map(function (f) { return c.add(f).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V && k !== 'fonts' && k !== 'share-inbox' && k !== 'libs'; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  /* ملف مُشارَك من تطبيق آخر (واتساب، المعرض…): يُحفظ ثم يُفتح التطبيق ليقرأه */
  if (e.request.method === 'POST' && /\/share-target\/?$/.test(u.pathname)) {
    e.respondWith(e.request.formData().then(function (fd) {
      var f = fd.get('file');
      return caches.open('share-inbox').then(function (c) {
        if (!f || typeof f === 'string') return;
        return c.put('./share-file', new Response(f, { headers: { 'Content-Type': f.type || 'application/octet-stream', 'X-Name': encodeURIComponent(f.name || 'file') } }));
      });
    }).catch(function () {}).then(function () { return Response.redirect(u.pathname.replace(/share-target\/?$/, '') + '?share=1', 303); }));
    return;
  }
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    /* الشبكة أولًا (لتصل التحديثات)، ثم النسخة المحفوظة دون اتصال */
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(function (r) {
      if (r.ok) { var cl = r.clone(); caches.open(V).then(function (c) { c.put(e.request, cl); }); }
      return r;
    }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('./index.html'); }); }));
    return;
  }
  /* 3.43: صور الأصناف من الخادم الجديد — الرابط يحمل وقت التعديل، فتُحفظ أول مرة وتعمل دون اتصال */
  if (/workers\.dev$/.test(u.hostname) && u.pathname.indexOf('/i/') === 0) {
    e.respondWith(caches.open('imgs').then(function (c) { return c.match(e.request).then(function (r) {
      return r || fetch(e.request).then(function (n) { if (n.ok) c.put(e.request, n.clone()); return n; });
    }); }));
    return;
  }
  /* مكتبات من CDN بإصدار ثابت (قارئ الباركود وملف wasm، SheetJS…): تُحفظ أول مرة وتعمل بعدها دون اتصال */
  if (/(^|\.)jsdelivr\.net$/.test(u.hostname) && /@\d/.test(u.pathname)) {
    e.respondWith(caches.open('libs').then(function (c) { return c.match(e.request).then(function (r) {
      return r || fetch(e.request).then(function (n) { if (n.ok) c.put(e.request, n.clone()); return n; });
    }); }));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open('fonts').then(function (c) { return c.match(e.request).then(function (r) {
      return r || fetch(e.request).then(function (n) { c.put(e.request, n.clone()); return n; });
    }); }));
  }
});

/* 3.36: التنبيهات الفورية (من الخادم الجديد) */
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'تنبيه', { body: d.body || '', icon: new URL('./icon-192.png', self.registration.scope).href, badge: new URL('./icon-192.png', self.registration.scope).href, tag: d.tag || '', renotify: !!d.tag, dir: 'rtl', lang: 'ar', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (ws) {
    for (var i = 0; i < ws.length; i++) if (ws[i].url.indexOf(url) === 0 && 'focus' in ws[i]) return ws[i].focus();
    return clients.openWindow(url);
  }));
});
