import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { konten } from '../shared/content';
import { Icon } from '../shared/ui';

const skenario = konten.audy.skenario;
type Skenario = (typeof skenario)[number];
const pilihan = [
  { topik: 'risiko', teks: 'Apa risikonya?' },
  { topik: 'izin', teks: 'Apa batas izinnya?' },
  { topik: 'peran', teks: 'Bagaimana AI membantu?' },
  { topik: 'tindakan', teks: 'Apa yang perlu dilakukan?' },
  { topik: 'laporan', teks: 'Lihat contoh laporan' },
] as const;
type Pertanyaan = (typeof pilihan)[number];

function Perisai() {
  return (
    <svg aria-hidden="true" width="36" height="36" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M20 3Q26 8 35 10V18Q35 30 20 37Q5 30 5 18V10Q14 8 20 3Z" />
      <path d="m13 19 5 5 9-10" />
    </svg>
  );
}

function Laporan({ data }: { data: Skenario }) {
  return (
    <div className="audy-laporan">
      <h3><Icon name="berita" /> Contoh laporan untuk ditinjau tim · {data.nama}</h3>
      <dl>
        <dt>Situasi fiktif</dt><dd>{data.ringkasan}</dd>
        <dt>Dampak</dt><dd>{data.risiko}</dd>
        <dt>Saran untuk ditinjau</dt><dd>{data.tindakan}</dd>
        <dt>Penanggung jawab</dt><dd>{data.penanggung_jawab}</dd>
      </dl>
    </div>
  );
}

export default function Audy() {
  const [aktif, setAktif] = useState<Skenario | null>(null);
  const [riwayat, setRiwayat] = useState<Pertanyaan[]>([]);
  const chat = useRef<HTMLElement>(null);
  const terbaru = useRef<HTMLDivElement>(null);
  const sisa = pilihan.filter((p) => !riwayat.includes(p));

  // Tombol yang dipilih hilang. Pindahkan fokus ke awal jawaban, termasuk untuk laporan panjang.
  function tampilkan(data: Skenario | null, urutan: Pertanyaan[]) {
    flushSync(() => {
      setAktif(data);
      setRiwayat(urutan);
    });
    terbaru.current?.focus({ preventScroll: true });
    const pesan = terbaru.current;
    const log = pesan?.parentElement;
    if (urutan.length && pesan && log) {
      log.scrollTop = pesan.offsetTop - parseFloat(getComputedStyle(log).paddingTop);
    }
    chat.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  return (
    <section ref={chat} id="demo" className="wadah audy-chat" aria-label="Percakapan terpandu dengan AUDY">
      <div className="audy-bar">
        <Perisai />
        <strong>AUDY</strong>
        <span>{aktif?.nama ?? 'Simulasi interaktif'}</span>
        {aktif && <button type="button" onClick={() => tampilkan(null, [])}><Icon name="ulang" size={17} />Mulai ulang</button>}
      </div>
      {!aktif ? (
        <div className="audy-awal" tabIndex={-1} ref={terbaru}>
          <h2>Halo, saya AUDY</h2>
          <p>Pilih satu situasi dan ikuti percakapan terpandu. Jawaban sudah disiapkan untuk demo.</p>
          <div className="audy-skenario">
            {skenario.map((s) => (
              <button key={s.nama} type="button" onClick={() => tampilkan(s, [])}>
                <strong>{s.nama}</strong>
                <span>{s.topik}</span>
                <Icon name="panah" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="audy-riwayat" role="log" aria-label="Riwayat percakapan" tabIndex={0}>
            <div className="audy-pasangan" ref={!riwayat.length ? terbaru : null} tabIndex={-1}>
              <p className="audy-tanya"><span className="sr-only">Anda: </span>{aktif.pembuka}</p>
              <div className="audy-jawab"><strong>AUDY</strong><p>{aktif.situasi}</p></div>
            </div>
            {riwayat.map((p, i) => (
              <div key={p.topik} className="audy-pasangan" ref={i === riwayat.length - 1 ? terbaru : null} tabIndex={-1}>
                <p className="audy-tanya"><span className="sr-only">Anda: </span>{p.teks}</p>
                <div className="audy-jawab">
                  <strong>AUDY</strong>
                  {p.topik === 'laporan' ? <Laporan data={aktif} /> : <p>{aktif[p.topik]}</p>}
                </div>
              </div>
            ))}
          </div>
          <div className="audy-pilihan" role="group" aria-label="Pertanyaan lanjutan">
            {sisa.map((p) => (
              <button key={p.topik} type="button" onClick={() => tampilkan(aktif, [...riwayat, p])}>
                {p.topik === 'laporan' && <Icon name="berita" size={17} />}{p.teks}
              </button>
            ))}
            {!sisa.length && <button type="button" onClick={() => tampilkan(null, [])}>Coba situasi lain <Icon name="panah" size={17} /></button>}
          </div>
        </>
      )}
    </section>
  );
}
