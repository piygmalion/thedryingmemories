// Formulir /lapor: tanpa kerangka, agar ringan di ponsel murah dan sinyal lemah.
(function () {
  var PETA = "https://piygmalion.github.io/aceh-terisolasi/data/daerah-terisolasi.geojson";
  var POLA_TELP = /(\+?62|\b0)8\d{7,11}\b/, POLA_NIK = /\b\d{16}\b/, POLA_EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
  var $ = function (id) { return document.getElementById(id); };
  var form = $("form"), status = $("status"), pilihDaerah = $("daerah");
  var daerah = [], titikGps = null;

  function tampil(pesan, jenis) {
    status.hidden = !pesan;
    status.className = "status" + (jenis ? " " + jenis : "");
    status.textContent = pesan || "";
    if (pesan) status.scrollIntoView({ block: "nearest" });
  }

  function sekarangWib() {
    return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 16);
  }
  $("waktu").value = sekarangWib();
  $("waktu").max = sekarangWib();

  // --- Daftar desa dari peta operasi (disimpan service worker untuk luring)
  function isiDaerah(fc) {
    daerah = (fc.features || []).filter(function (f) { return f.properties && f.properties.id && f.geometry; }).map(function (f) {
      var p = f.properties;
      return { id: p.id, nama: p.nama, kec: p.kecamatan || "", kab: p.kabupaten || "", jenis: p.jenis, lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] };
    });
    var perKab = {};
    daerah.forEach(function (d) { (perKab[d.kab] = perKab[d.kab] || []).push(d); });
    pilihDaerah.innerHTML = '<option value="">Pilih desa atau ruas jalan</option>';
    Object.keys(perKab).sort().forEach(function (kab) {
      var g = document.createElement("optgroup");
      g.label = kab;
      perKab[kab].sort(function (a, b) { return a.nama.localeCompare(b.nama); }).forEach(function (d) {
        var o = document.createElement("option");
        o.value = d.id;
        o.textContent = d.jenis === "desa" ? d.nama + " (Kec. " + d.kec + ")" : d.nama;
        g.appendChild(o);
      });
      pilihDaerah.appendChild(g);
    });
    var lain = document.createElement("option");
    lain.value = "lain";
    lain.textContent = "Tidak ada di daftar (pakai lokasi saya)";
    pilihDaerah.appendChild(lain);
  }
  fetch(PETA).then(function (r) { return r.json(); }).then(isiDaerah).catch(function () {
    pilihDaerah.innerHTML = '<option value="lain">Daftar desa belum termuat; pakai lokasi saya</option>';
  });

  // --- Lokasi ponsel, dibulatkan 3 desimal (±110 m), lalu cari desa terdekat (≤ 3 km)
  var bulat3 = function (n) { return Math.round(n * 1000) / 1000; };
  function jarakKm(a, b) {
    var r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 12742 * Math.asin(Math.sqrt(h));
  }
  $("gps").addEventListener("click", function () {
    var ket = $("gps-ket");
    if (!navigator.geolocation) { ket.textContent = "Ponsel ini tidak memberi lokasi. Pilih desa dari daftar."; return; }
    ket.textContent = "Mencari lokasi…";
    navigator.geolocation.getCurrentPosition(function (pos) {
      titikGps = { lng: bulat3(pos.coords.longitude), lat: bulat3(pos.coords.latitude) };
      var dekat = null;
      daerah.forEach(function (d) { var j = jarakKm(titikGps, d); if (j <= 3 && (!dekat || j < dekat.j)) dekat = { d: d, j: j }; });
      if (dekat) { pilihDaerah.value = dekat.d.id; ket.textContent = "Lokasi didapat, dekat " + dekat.d.nama + "."; }
      else { pilihDaerah.value = "lain"; ket.textContent = "Lokasi didapat."; }
    }, function () {
      ket.textContent = "Lokasi tidak didapat. Izinkan lokasi atau pilih desa dari daftar.";
    }, { enableHighAccuracy: false, timeout: 20000, maximumAge: 300000 });
  });

  // --- Kirim: simpan ke antrean dulu, lalu coba kirim
  function idBaru() {
    if (self.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); crypto.getRandomValues(b); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }

  function periksa(f) {
    var kat = f.querySelector("input[name=kategori]:checked");
    if (!kat) return "Pilih jenis kondisi.";
    var u = f.uraian.value.trim();
    if (u.length < 5) return "Ceritakan kondisinya, minimal satu kalimat pendek.";
    // Rapatkan angka berspasi/bertitik/berstrip ("0812 3456-7890") sebelum diuji; sama dengan lib/data-pribadi.ts.
    var rapat = u.replace(/(\d)[\s.\-]+(?=\d)/g, "$1");
    if (POLA_TELP.test(rapat)) return "Hapus nomor telepon dari uraian. Tulis di kolom kontak bila ingin dihubungi.";
    if (POLA_NIK.test(rapat)) return "Hapus angka 16 digit (seperti NIK) dari uraian.";
    if (POLA_EMAIL.test(u)) return "Hapus alamat email dari uraian.";
    if (!f.waktu.value) return "Isi kapan kondisi itu terlihat.";
    var d = pilihDaerah.value;
    if (!d) return "Pilih desa atau pakai lokasi Anda.";
    if (d === "lain" && !titikGps) return "Tekan “Pakai lokasi saya” atau pilih desa dari daftar.";
    if (!f.setuju.checked) return "Centang persetujuan dulu.";
    return null;
  }

  function perbaruiAntrean(hasil) {
    return Antrean.semua().then(function (sisa) {
      if (hasil && hasil.ditolak.length) {
        tampil("Laporan ditolak: " + hasil.ditolak.map(function (x) { return x.pesan; }).join(" "), "galat");
      } else if (sisa.length) {
        tampil(sisa.length + " laporan tersimpan di ponsel dan menunggu sinyal. Biarkan halaman ini, atau buka lagi nanti; laporan terkirim sendiri.", "");
      } else if (hasil && hasil.terkirim) {
        tampil("Terima kasih. Laporan terkirim dan akan dibaca tim sebelum tampil di peta.", "ok");
      }
    });
  }

  function cobaKirim() {
    return Antrean.kirimSemua().then(perbaruiAntrean, function () { return perbaruiAntrean(null); });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var galat = periksa(form);
    if (galat) return tampil(galat, "galat");
    var d = pilihDaerah.value, area = null, titik = titikGps;
    if (d && d !== "lain") {
      area = daerah.filter(function (x) { return x.id === d; })[0];
      if (!titik && area) titik = { lng: area.lng, lat: area.lat };
    }
    var lap = {
      id_klien: idBaru(),
      kategori: form.querySelector("input[name=kategori]:checked").value,
      uraian: form.uraian.value.trim(),
      waktu_kejadian: new Date(form.waktu.value + ":00+07:00").toISOString(),
      lng: titik.lng,
      lat: titik.lat,
      area_id: area ? area.id : null,
      kontak: form.kontak.value.trim() || null,
      persetujuan: true,
      situs: form.situs.value || undefined,
      disimpan: new Date().toISOString(),
    };
    $("kirim").disabled = true;
    Antrean.simpan(lap).then(function () {
      form.reset();
      titikGps = null;
      $("gps-ket").textContent = "";
      $("waktu").value = sekarangWib();
      if (navigator.serviceWorker && navigator.serviceWorker.ready && "SyncManager" in self) {
        navigator.serviceWorker.ready.then(function (r) { return r.sync.register("kirim-laporan"); }).catch(function () {});
      }
      return cobaKirim();
    }).catch(function () {
      tampil("Ponsel tidak bisa menyimpan laporan. Coba lagi.", "galat");
    }).then(function () { $("kirim").disabled = false; });
  });

  // Kirim ulang yang mengantre: saat dibuka, saat sinyal kembali, dan tiap 2 menit selama terbuka.
  window.addEventListener("online", cobaKirim);
  setInterval(function () { if (navigator.onLine !== false) cobaKirim(); }, 120000);
  cobaKirim();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/lapor/sw.js", { scope: "/lapor" }).catch(function () {});
    navigator.serviceWorker.addEventListener("message", function (e) {
      if (e.data && e.data.jenis === "terkirim") perbaruiAntrean(e.data.hasil);
    });
  }
})();
