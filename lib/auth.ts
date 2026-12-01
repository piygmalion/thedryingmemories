import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "tdm_admin";
const UMUR_DETIK = 60 * 60 * 24 * 7;

function rahasia(): string {
  const s = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD;
  if (!s) throw new Error("ADMIN_PASSWORD belum diisi");
  return s;
}

function tanda(nilai: string): string {
  return createHmac("sha256", rahasia()).update(nilai).digest("base64url");
}

function samaAman(a: string, b: string): boolean {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function adminTersedia(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function cekSandi(sandi: string): boolean {
  const benar = process.env.ADMIN_PASSWORD;
  if (!benar) return false;
  return samaAman(tanda(sandi), tanda(benar));
}

export async function buatSesi(): Promise<void> {
  const habis = Math.floor(Date.now() / 1000) + UMUR_DETIK;
  const nilai = `${habis}.${tanda(String(habis))}`;
  (await cookies()).set(COOKIE, nilai, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: UMUR_DETIK,
  });
}

export async function hapusSesi(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function sudahMasuk(): Promise<boolean> {
  if (!adminTersedia()) return false;
  const nilai = (await cookies()).get(COOKIE)?.value;
  if (!nilai) return false;
  const [habis, sig] = nilai.split(".");
  if (!habis || !sig || Number(habis) < Date.now() / 1000) return false;
  return samaAman(sig, tanda(habis));
}

/** Panggil di awal setiap halaman dan server action admin. */
export async function wajibAdmin(): Promise<void> {
  if (!(await sudahMasuk())) redirect("/admin/masuk");
}
