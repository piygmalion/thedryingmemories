/** Tanggal air datang. 27 November 2025 = hari ke-1. */
const AWAL = Date.UTC(2025, 10, 26);

/** Jumlah hari sejak 26 November 2025 menurut tanggal di Aceh (WIB). */
export function hariSejakBanjir(kini = new Date()) {
  const [t, b, h] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(kini).split("-").map(Number);
  return Math.max(0, Math.round((Date.UTC(t, b - 1, h) - AWAL) / 86400000));
}

