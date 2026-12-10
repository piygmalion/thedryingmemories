// Service worker /lapor: formulir tetap terbuka tanpa sinyal, laporan terkirim saat sinyal kembali.
importScripts("/lapor/antrean.js");

var VERSI = "lapor-v2";
var KERANGKA = ["/lapor", "/lapor/lapor.js", "/lapor/antrean.js", "/lapor/manifest.webmanifest", "/lapor/ikon.svg"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(KERANGKA); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("lapor-") === 0 && k !== VERSI; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function batasWaktu(ms) { return new Promise(function (_, t) { setTimeout(function () { t(new Error("waktu habis")); }, ms); }); }

// Kerangka: simpanan dulu, segarkan di belakang.
function simpananDulu(req) {
  return caches.open(VERSI).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (lama) {
      var baru = fetch(req).then(function (res) { if (res.ok) c.put(req, res.clone()); return res; });
      return lama || baru;
    });
  });
}

// Daftar desa: jaringan dulu (8 detik), lalu simpanan.
function jaringanDulu(req) {
  return caches.open(VERSI).then(function (c) {
    return Promise.race([fetch(req), batasWaktu(8000)]).then(function (res) {
      if (res.ok) c.put(req, res.clone());
      return res;
    }).catch(function (e) {
      return c.match(req).then(function (lama) { if (lama) return lama; throw e; });
    });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.pathname.indexOf("/data/daerah-terisolasi.geojson") !== -1) return e.respondWith(jaringanDulu(req));
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate" && (url.pathname === "/lapor" || url.pathname === "/lapor/")) {
    return e.respondWith(simpananDulu(new Request("/lapor")));
  }
  if (url.pathname.indexOf("/lapor/") === 0) return e.respondWith(simpananDulu(req));
});

// Background Sync (Chrome Android). iPhone tidak mendukung; halaman mengirim ulang saat dibuka.
self.addEventListener("sync", function (e) {
  if (e.tag !== "kirim-laporan") return;
  e.waitUntil(self.Antrean.kirimSemua().then(function (h) {
    return self.clients.matchAll().then(function (cs) { cs.forEach(function (c) { c.postMessage({ jenis: "terkirim", hasil: h }); }); });
  }));
});
