/* Pózovník™ — offline mezipaměť */
var V = "pv-shell-v1";
var SHELL = ["./", "index.html", "app.css", "app.js", "data.js", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("pv-shell") === 0 && k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (/\/(rx|pt|mf)-/.test(u.pathname)) return;
  var isImg = /\/(img|sil)\//.test(u.pathname), isPdf = /\/pdf\//.test(u.pathname);
  if (isImg || isPdf) {
    e.respondWith(caches.open("pv-img-v1").then(function (c) {
      return c.match(e.request).then(function (m) {
        return m || fetch(e.request).then(function (r) { if (r.ok && isImg) c.put(e.request, r.clone()); return r; });
      });
    }));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (m) {
    var net = fetch(e.request).then(function (r) { if (r.ok) caches.open(V).then(function (c) { c.put(e.request, r.clone()); }); return r; }).catch(function () { return m || caches.match("index.html"); });
    return m || net;
  }));
});
