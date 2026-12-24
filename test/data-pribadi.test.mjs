import { test } from "node:test";
import assert from "node:assert/strict";
import { cekCatatanInternal, cekDataPribadi, rapatkanAngka } from "../lib/data-pribadi.ts";

test("nomor telepon dan NIK berspasi, bertitik, atau berstrip ditolak", () => {
  for (const u of [
    "Hubungi 081234567890",
    "Hubungi 0812 3456 7890",
    "Hubungi 0812-3456-7890",
    "WA +62 812 3456 7890",
    "Telp 0812.3456.7890",
    "NIK 1104 0123 4567 8901",
  ]) {
    assert.ok(cekDataPribadi(u), `lolos: "${u}"`);
  }
});

test("angka biasa di uraian tidak dikira data pribadi", () => {
  for (const u of [
    "Jalan putus 3 km dari desa, 120 KK terjebak sejak 7 Desember 2026",
    "Sekitar 2.500 jiwa, jembatan 22 m hanyut pukul 08.30",
    "Longsor di km 08 arah Blangkejeren, 1.200 meter",
  ]) {
    assert.equal(cekDataPribadi(u), null, u);
  }
});

test("email ditolak", () => {
  assert.ok(cekDataPribadi("kirim ke warga@contoh.id"));
});

test("rapatkanAngka", () => {
  assert.equal(rapatkanAngka("0812 3456-7890"), "081234567890");
  assert.equal(rapatkanAngka("pukul 08.30, 3 km"), "pukul 0830, 3 km");
});

test("saringan di /lapor (browser) sama dengan server", async () => {
  const { readFile } = await import("node:fs/promises");
  const js = await readFile(new URL("../public/lapor/lapor.js", import.meta.url), "utf8");
  assert.ok(js.includes('u.replace(/(\\d)[\\s.\\-]+(?=\\d)/g, "$1")'), "lapor.js tidak merapatkan angka seperti lib/data-pribadi.ts");
});

test("koordinat dan nama berkas tidak boleh masuk cerita publik", () => {
  for (const u of ["GPS 4,6322°N 96,6463°E", "Stempel GPS 4°32'5\"N 96°40'24\"E", "di 4.6322, 96.6463", "Berkas asli: VID-20261209-WA0016.mp4"]) {
    assert.ok(cekCatatanInternal(u), `lolos: "${u}"`);
  }
  for (const u of ["Jembatan hanyut lagi, malam 8–9 Desember 2026.", "Suhu 30°C, 1.200 warga mengungsi."]) {
    assert.equal(cekCatatanInternal(u), null, u);
  }
});
