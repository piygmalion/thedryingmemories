// Antrean laporan luring untuk /lapor. Dipakai halaman (lewat <script>) dan service worker (importScripts).
// Laporan disimpan di IndexedDB lalu dikirim saat ada sinyal. id_klien membuat kiriman ulang tidak ganda.
(function (g) {
  var DB = "tdm-lapor", STORE = "antrean";

  function buka() {
    return new Promise(function (ok, gagal) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE, { keyPath: "id_klien" }); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { gagal(r.error); };
    });
  }

  function tx(mode, kerja) {
    return buka().then(function (db) {
      return new Promise(function (ok, gagal) {
        var t = db.transaction(STORE, mode), s = t.objectStore(STORE), hasil;
        var req = kerja(s);
        if (req) req.onsuccess = function () { hasil = req.result; };
        t.oncomplete = function () { db.close(); ok(hasil); };
        t.onerror = function () { db.close(); gagal(t.error); };
      });
    });
  }

  var sedangKirim = null;

  var Antrean = {
    simpan: function (lap) { return tx("readwrite", function (s) { return s.put(lap); }); },
    semua: function () { return tx("readonly", function (s) { return s.getAll(); }).then(function (x) { return x || []; }); },
    hapus: function (id) { return tx("readwrite", function (s) { return s.delete(id); }); },
    /** Kirim semua yang mengantre. Hasil: { terkirim, ditolak: [{uraian, pesan}], sisa } */
    kirimSemua: function () {
      if (sedangKirim) return sedangKirim;
      var hasil = { terkirim: 0, ditolak: [], sisa: 0 };
      sedangKirim = Antrean.semua().then(function (daftar) {
        return daftar.reduce(function (p, lap) {
          return p.then(function () {
            var data = Object.assign({}, lap);
            delete data.disimpan;
            return fetch("/api/laporan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
              .then(function (res) {
                if (res.ok) { hasil.terkirim++; return Antrean.hapus(lap.id_klien); }
                if (res.status === 400) {
                  return res.json().catch(function () { return {}; }).then(function (j) {
                    hasil.ditolak.push({ uraian: lap.uraian, pesan: j.error || "Ditolak." });
                    return Antrean.hapus(lap.id_klien);
                  });
                }
                hasil.sisa++; // 429, 5xx: coba lagi nanti
              })
              .catch(function () { hasil.sisa++; });
          });
        }, Promise.resolve());
      }).then(function () { sedangKirim = null; return hasil; }, function (e) { sedangKirim = null; throw e; });
      return sedangKirim;
    },
  };

  g.Antrean = Antrean;
})(typeof self !== "undefined" ? self : this);
