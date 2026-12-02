#!/usr/bin/env node
/**
 * Unggah satu folder press kit ke bucket publik Supabase "press-kit".
 * Path di bucket = path relatif di folder, jadi file lama dengan nama sama tertimpa
 * (tautan di situs tetap sama).
 *
 *   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
 *     node scripts/unggah-press-kit.mjs <folder> [awalan-path]
 *
 * Contoh: isi ZIP press kit yang sudah diekstrak + file ZIP-nya sendiri di akar folder.
 */
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative, extname } from "node:path";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const kunci = process.env.SUPABASE_SERVICE_ROLE_KEY;
const [folder, awalan = ""] = process.argv.slice(2);
if (!url || !kunci || !folder) {
  console.error("Pakai: NEXT_PUBLIC_SUPABASE_URL=.. SUPABASE_SERVICE_ROLE_KEY=.. node scripts/unggah-press-kit.mjs <folder> [awalan]");
  process.exit(1);
}

const TIPE = {
  ".pdf": "application/pdf", ".zip": "application/zip", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".md": "text/markdown; charset=utf-8",
  ".mp4": "video/mp4", ".mov": "video/quicktime",
};

async function* jelajah(d) {
  for (const e of await readdir(d, { withFileTypes: true })) {
    if (e.name.startsWith(".")) continue;
    const p = join(d, e.name);
    if (e.isDirectory()) yield* jelajah(p);
    else yield p;
  }
}

let n = 0;
for await (const f of jelajah(folder)) {
  const path = [awalan, relative(folder, f).split("\\").join("/")].filter(Boolean).join("/");
  const tipe = TIPE[extname(f).toLowerCase()] ?? "application/octet-stream";
  const res = await fetch(`${url}/storage/v1/object/press-kit/${path.split("/").map(encodeURIComponent).join("/")}`, {
    method: "POST",
    headers: { authorization: `Bearer ${kunci}`, apikey: kunci, "content-type": tipe, "x-upsert": "true", "cache-control": "max-age=300" },
    body: await readFile(f),
  });
  if (!res.ok) {
    console.error(`GAGAL ${path}: ${res.status} ${await res.text()}`);
    process.exitCode = 1;
  } else {
    n++;
    console.log(`ok ${path} (${Math.round((await stat(f)).size / 1024)} KB)`);
  }
}
console.log(`${n} file terunggah.`);
