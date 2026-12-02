/** Ajakan mengirim video ke arsip warga, di bawah laman Catatan. */
export function Ajakan({ ringkas = false }: { ringkas?: boolean }) {
  return (
    <section className="section dark on-dark ct-ajak" aria-labelledby="judul-ajak">
      <div className="wrap ct-ajak__in">
        <div className="ct-ajak__kiri">
          {!ringkas && <p className="label">Arsip Warga untuk Merawat Ingatan</p>}
          <h2 id="judul-ajak" className="judul h3">Ada yang belum pulih di sekitarmu? Tulis atau rekam, lalu kirimkan.</h2>
        </div>
        <div className="ct-ajak__kanan">
          {!ringkas && (
            <p>
              Kirim tulisan atau video pendek tentang rumah yang belum kembali, kebun yang belum bisa ditanami, atau keseharian yang
              masih berjuang. Setiap kiriman kami tinjau dulu. Tulisan yang terpilih terbit di Catatan, dengan namamu atau tanpa nama.
            </p>
          )}
          <div className="btn-row">
            <a className="btn btn--solid" href="/kirim?jenis=tulisan">Kirim tulisan</a>
            <a className="btn" href="/kirim">Kirim video</a>
            {!ringkas && <a className="btn" href="/kirim#cara">Cara kami meninjau</a>}
          </div>
        </div>
      </div>
    </section>
  );
}
