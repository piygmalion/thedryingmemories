import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { situs } from "./content";
import type { Kampanye, Pemutaran, RencanaKonten } from "./types";

export type DrafPosting = {
  caption: string;
  saran_visual: string;
  alasan: string;
};

export function agenAktif(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

const SKEMA = {
  type: "object",
  additionalProperties: false,
  required: ["draf"],
  properties: {
    draf: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["caption", "saran_visual", "alasan"],
        properties: {
          caption: { type: "string", description: "Caption Instagram lengkap, termasuk ajakan dan tagar." },
          saran_visual: { type: "string", description: "Gambar atau potongan video yang sebaiknya dipakai." },
          alasan: { type: "string", description: "Satu kalimat: kenapa draf ini cocok dengan kampanye." },
        },
      },
    },
  },
} as const;

function sistem(): string {
  return `Anda menulis draf posting media sosial untuk film dokumenter 45 menit "${situs.judul}" (judul internasional "${situs.judulInternasional}"), sebuah inisiatif ${situs.inisiator.nama}. Gerakannya bernama "${situs.namaGerakan}" dengan label "${situs.labelGerakan}".

Tentang film:
${situs.tentang.paragraf.join("\n\n")}

${situs.pernyataan.pembuka} ${situs.pernyataan.penutup}

Cara menulis:
- Bahasa Indonesia, kalimat pendek, tenang, konkret. "Kami" untuk pembuat film, "kita" saat mengajak.
- Hindari kata bombastis seperti "dahsyat", "memilukan", "tragis". Jangan mengeksploitasi duka. Emosi utamanya keteguhan untuk mengingat, bukan iba.
- Jangan mengarang fakta, angka, kutipan, nama, tanggal, atau tempat. Pakai hanya yang ada di konteks. Jika butuh detail yang tidak ada, tulis [ISI] di caption.
- Caption Instagram maksimal sekitar 1.200 karakter, 3–6 tagar relevan di akhir (selalu sertakan #KetikaIngatanMengering).
- Akun film: @filmketikaingatanmengering. Akun inisiator: @humansight.id. Situs: thedryingmemories.id.
- Semua draf akan dibaca dan disetujui manusia sebelum terbit.`;
}

export async function buatDraf(opsi: {
  permintaan: string;
  jumlah: number;
  kampanye?: Kampanye | null;
  konten?: RencanaKonten | null;
  pemutaran?: Pemutaran | null;
}): Promise<DrafPosting[]> {
  const client = new Anthropic();
  const bagian: string[] = [];
  if (opsi.kampanye) {
    const k = opsi.kampanye;
    bagian.push(
      `Kampanye: ${k.nama}\nTujuan: ${k.tujuan ?? "-"}\nAudiens: ${k.audiens ?? "-"}\nPesan kunci: ${k.pesan_kunci ?? "-"}\nNada: ${k.nada ?? "-"}\nPeriode: ${k.mulai ?? "?"} s.d. ${k.selesai ?? "?"}\nCatatan: ${k.catatan ?? "-"}`,
    );
  }
  if (opsi.konten) {
    const c = opsi.konten;
    bagian.push(`Rencana konten: ${c.judul}\nTanggal: ${c.tanggal ?? "-"}\nFormat: ${c.format ?? "-"}\nPilar: ${c.pilar ?? "-"}\nRingkasan: ${c.ringkasan ?? "-"}`);
  }
  if (opsi.pemutaran) {
    const p = opsi.pemutaran;
    bagian.push(
      `Pemutaran: ${p.tanggal}${p.jam ? `, ${p.jam}` : ""} di ${p.tempat}, ${p.kota}. Penyelenggara: ${p.penyelenggara ?? "-"}. Tautan: ${p.tautan ?? "-"}. Catatan: ${p.catatan ?? "-"}`,
    );
  }
  bagian.push(`Permintaan: ${opsi.permintaan || "Buat draf posting Instagram."}`);
  bagian.push(`Buat ${opsi.jumlah} draf berbeda sudut pandangnya.`);

  const res = await client.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 8000,
    thinking: { type: "adaptive" },
    output_config: { effort: "medium", format: { type: "json_schema", schema: SKEMA } },
    system: sistem(),
    messages: [{ role: "user", content: bagian.join("\n\n") }],
  });

  if (res.stop_reason === "refusal") throw new Error("Permintaan ditolak oleh model.");
  if (res.stop_reason === "max_tokens") throw new Error("Jawaban terpotong. Coba minta lebih sedikit draf.");
  const teks = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  const hasil = JSON.parse(teks) as { draf: DrafPosting[] };
  return hasil.draf.slice(0, opsi.jumlah);
}
