/**
 * Timpa data dasar dengan terjemahan. Objek digabung per kunci, larik digabung per posisi,
 * teks dan angka diganti. Kunci yang diawali "_" (catatan untuk penyunting) diabaikan.
 * Bagian yang tidak diterjemahkan tetap memakai data dasar.
 */
export function timpa<T>(dasar: T, atas: unknown): T {
  if (atas === undefined || atas === null) return dasar;
  if (Array.isArray(dasar)) {
    if (!Array.isArray(atas)) return dasar;
    return dasar.map((d, i) => timpa(d, atas[i])) as T;
  }
  if (dasar && typeof dasar === "object") {
    if (typeof atas !== "object" || Array.isArray(atas)) return dasar;
    const hasil: Record<string, unknown> = { ...(dasar as Record<string, unknown>) };
    for (const [k, v] of Object.entries(atas as Record<string, unknown>)) {
      if (k.startsWith("_")) continue;
      hasil[k] = k in hasil ? timpa(hasil[k], v) : v;
    }
    return hasil as T;
  }
  return (typeof atas === typeof dasar ? atas : dasar) as T;
}
