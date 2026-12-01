/**
 * Garis air: batas antara bagian terang dan gelap digambar seperti bekas banjir di dinding rumah.
 * Beberapa garis noda bertingkat (air surut bertahap) dan satu tanggal ditulis di garis tertinggi,
 * seperti warga menandai tinggi air di tembok.
 */
const W = 1440;
const H = 140;

// Tepi bergelombang yang tetap (deterministik), bukan acak, supaya server dan klien sama.
function tepi(dasar: number, amp: number, fase: number) {
  const titik: string[] = [];
  for (let x = 0; x <= W; x += 24) {
    const y =
      dasar +
      Math.sin(x / 97 + fase) * amp +
      Math.sin(x / 31 + fase * 2.3) * amp * 0.35 +
      Math.sin(x / 211 + fase * 0.7) * amp * 0.8;
    titik.push(`${x},${y.toFixed(1)}`);
  }
  return titik;
}

/** `atas`: warna bidang di atas garis (kertas). Di bawah garis dibiarkan tembus supaya latar bagian gelap terlihat. */
export function GarisAir({ atas, tanggal, fase = 0 }: { atas: string; tanggal?: string; fase?: number }) {
  const bawah = tepi(110, 6, 0.4 + fase);
  const noda = [
    { pts: tepi(26, 3.5, 1.9 + fase), op: 0.35 },
    { pts: tepi(52, 4, 3.1 + fase), op: 0.5 },
    { pts: tepi(80, 4.5, 4.4 + fase), op: 0.7 },
  ];
  const isi = `M0,0 L${W},0 L${[...bawah].reverse().join(" L")} Z`;
  const pita = `M${noda[0].pts.join(" L")} L${[...bawah].reverse().join(" L")} Z`;
  return (
    <div className="garis-air" aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" focusable="false">
        <defs>
          <linearGradient id={`noda-air-${fase}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--tide)" stopOpacity="0.04" />
            <stop offset="1" stopColor="var(--tide)" stopOpacity="0.42" />
          </linearGradient>
        </defs>
        <path d={isi} fill={atas} />
        <path d={pita} fill={`url(#noda-air-${fase})`} />
        {noda.map((n, i) => (
          <polyline key={i} points={n.pts.join(" ")} fill="none" stroke="var(--tide)" strokeOpacity={n.op}
            strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {tanggal && <span className="garis-air__tanggal">{tanggal}</span>}
    </div>
  );
}
