import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// lib/laporan.ts ditulis untuk Next: memakai "server-only" dan impor tanpa ekstensi.
// Kait ini hanya berlaku di proses uji, supaya aturan /lapor bisa dites tanpa mengubah kode server.
const LIB = new URL("../lib/", import.meta.url).href;
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    if (/^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/.test(specifier) && context.parentURL?.startsWith(LIB)) {
      return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});

const { periksaMasukan, bulat3, dalamAceh, hashIp, BATAS_URAIAN } = await import("../lib/laporan.ts");

/** Isian sah; tiap uji menimpa satu kolom. */
const sah = (timpa = {}) => ({
  id_klien: "3f2b8c1e-4a5d-4e6f-8a9b-0c1d2e3f4a5b",
  kategori: "akses",
  uraian: "Jembatan gantung putus, 120 KK terjebak.",
  waktu_kejadian: new Date(Date.now() - 3600_000).toISOString(),
  lng: 96.84561,
  lat: 4.62149,
  area_id: "aceh-tengah/linge/jamat",
  kontak: "  Pak Keuchik  ",
  persetujuan: true,
  ...timpa,
});

const galat = (timpa) => {
  const h = periksaMasukan(sah(timpa));
  assert.ok("galat" in h, `seharusnya ditolak: ${JSON.stringify(timpa)}`);
  return h.galat;
};

test("isian sah diterima, koordinat dibulatkan 3 desimal, kontak dirapikan", () => {
  const h = periksaMasukan(sah());
  assert.ok("data" in h, JSON.stringify(h));
  assert.equal(h.data.lng, 96.846);
  assert.equal(h.data.lat, 4.621);
  assert.equal(h.data.kontak, "Pak Keuchik");
  assert.equal(h.data.area_id, "aceh-tengah/linge/jamat");
  assert.equal(h.data.persetujuan, true);
  assert.match(h.data.waktu_kejadian, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
});

test("id_klien harus UUID", () => {
  assert.equal(galat({ id_klien: "bukan-uuid" }), "Data tidak valid.");
  assert.equal(galat({ id_klien: 123 }), "Data tidak valid.");
});

test("kategori di luar daftar ditolak", () => {
  assert.equal(galat({ kategori: "gosip" }), "Pilih jenis kondisi.");
  assert.equal(galat({ kategori: "toString" }), "Pilih jenis kondisi.");
});

test("batas panjang uraian", () => {
  assert.match(galat({ uraian: "  ab  " }), /minimal satu kalimat/);
  assert.match(galat({ uraian: "a".repeat(BATAS_URAIAN.maks + 1) }), /maksimal 1000/);
  assert.ok("data" in periksaMasukan(sah({ uraian: "a".repeat(BATAS_URAIAN.maks) })));
});

test("uraian dengan data pribadi ditolak", () => {
  assert.match(galat({ uraian: "Hubungi 0812 3456 7890 untuk bantuan" }), /nomor telepon/);
  assert.match(galat({ uraian: "Kirim kabar ke warga@contoh.id ya" }), /email/);
});

test("waktu kejadian: wajib, tidak di masa depan, tidak sebelum November 2026", () => {
  assert.match(galat({ waktu_kejadian: "kemarin" }), /kapan kondisi/);
  assert.match(galat({ waktu_kejadian: undefined }), /kapan kondisi/);
  assert.match(galat({ waktu_kejadian: new Date(Date.now() + 3600_000).toISOString() }), /masa depan/);
  assert.match(galat({ waktu_kejadian: "2026-10-31T23:59:00+07:00" }), /sejak November 2026/);
  assert.ok("data" in periksaMasukan(sah({ waktu_kejadian: "2026-11-01T00:00:00+07:00" })));
});

test("lokasi wajib angka dan berada di Aceh", () => {
  assert.match(galat({ lng: "timur" }), /Pilih desa/);
  assert.match(galat({ lat: undefined }), /Pilih desa/);
  assert.match(galat({ lng: 106.8, lat: -6.2 }), /luar Aceh/); // Jakarta
  assert.match(galat({ lng: null, lat: null }), /luar Aceh/); // Number(null) = 0
});

test("area_id yang tidak berpola dibuang, bukan menolak laporan", () => {
  for (const area_id of ["Aceh Tengah/Linge", "../etc", "satu-ruas", 7, undefined]) {
    const h = periksaMasukan(sah({ area_id }));
    assert.ok("data" in h, String(area_id));
    assert.equal(h.data.area_id, null, String(area_id));
  }
});

test("persetujuan harus benar-benar true", () => {
  assert.match(galat({ persetujuan: "true" }), /Centang persetujuan/);
  assert.match(galat({ persetujuan: false }), /Centang persetujuan/);
});

test("kontak kosong menjadi null dan dipotong 160 huruf", () => {
  assert.equal(periksaMasukan(sah({ kontak: "   " })).data.kontak, null);
  assert.equal(periksaMasukan(sah({ kontak: 812 })).data.kontak, null);
  assert.equal(periksaMasukan(sah({ kontak: "k".repeat(200) })).data.kontak.length, 160);
});

test("bulat3 dan dalamAceh", () => {
  assert.equal(bulat3(4.62149), 4.621);
  assert.equal(bulat3(96.8456), 96.846);
  assert.equal(dalamAceh(96.8, 4.6), true);
  assert.equal(dalamAceh(4.6, 96.8), false); // lng dan lat tertukar
  assert.equal(dalamAceh(99.01, 4.6), false);
});

test("hashIp: tetap untuk IP yang sama, tidak memuat IP, null tanpa header", () => {
  const req = (h) => new Request("https://contoh.id/api/laporan", { headers: h });
  const a = hashIp(req({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }));
  assert.equal(a, hashIp(req({ "x-forwarded-for": "203.0.113.7" })));
  assert.notEqual(a, hashIp(req({ "x-forwarded-for": "203.0.113.8" })));
  assert.equal(a.length, 32);
  assert.ok(!a.includes("203.0.113.7"));
  assert.equal(hashIp(req({})), null);
});
