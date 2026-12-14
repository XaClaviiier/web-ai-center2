/* Demo SplineVol: alur penelitian pengukuran volume dalam lima tahap. Ilustrasi konseptual statis
   (SplineVolDiagram); tidak ada kamera, citra, atau perhitungan volume sampel. Tata letak memakai ulang
   kelas demo Implan Gigi (styles/implan-gigi.css) agar seluruh halaman demo seragam. */
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { image, konten } from '../shared/content';
import { Icon } from '../shared/ui';
import SplineVolDiagram from './SplineVolDiagram';

const D = konten.splinevol;
type Tahap = (typeof D.tahap)[number];

function TahapDemo({ t, i, hidden, judulRef }: {
  t: Tahap;
  i: number;
  hidden: boolean;
  judulRef: (node: HTMLHeadingElement | null) => void;
}) {
  const keterangan = 'keterangan' in t ? t.keterangan : '';
  return (
    <div className="ig-tahap" hidden={hidden}>
      <figure className="ig-gambar">
        <div className="ig-gambar__kepala">
          <span className="badge badge--simulasi">Ilustrasi Konseptual</span>
          <span className="ig-gambar__nonklinis">Bentuk sintetis, bukan citra penelitian</span>
        </div>
        <SplineVolDiagram tahap={i} label={`${t.ilustrasi} ${keterangan}`.trim()} />
        {keterangan && <figcaption className="ig-gambar__keterangan">{keterangan}</figcaption>}
        {t.legenda.length > 0 && (
          <ul className="ig-legenda">
            {t.legenda.map((l) => (
              <li key={l.kelas}>
                <span className={`ig-sw sv-sw--${l.kelas}`} aria-hidden="true" />
                {l.teks}
              </li>
            ))}
          </ul>
        )}
      </figure>
      <div className="ig-panel">
        <p className="tentang-label">{`Tahap ${i + 1} dari ${D.tahap.length}`}</p>
        <h3 ref={judulRef} tabIndex={-1}>{t.judul}</h3>
        <p>{t.inti}</p>
        <div>
          <h4>Apa yang ditunjukkan</h4>
          <p className="teks-sekunder">{t.ditunjukkan}</p>
        </div>
        <div>
          <h4>Dalam penelitian</h4>
          <p className="teks-sekunder">{t.penelitian}</p>
        </div>
      </div>
    </div>
  );
}

function BagianDemo() {
  const [aktif, setAktif] = useState(0);
  const judul = useRef<(HTMLHeadingElement | null)[]>([]);
  const stepper = useRef<HTMLOListElement>(null);
  const demo = useRef<HTMLElement>(null);
  const akhir = D.tahap.length - 1;

  function pilih(n: number) {
    flushSync(() => setAktif(n));
    judul.current[n]?.focus({ preventScroll: true });
    if ((stepper.current?.getBoundingClientRect().top ?? 0) < 0) demo.current?.scrollIntoView({ block: 'start' });
  }

  return (
    <section ref={demo} className="bagian bagian--muda ig-demo" id="demo" aria-labelledby="sv-j-demo">
      <div className="wadah">
        <div className="ig-kepala-demo">
          <h2 id="sv-j-demo">Dari satu citra menjadi volume</h2>
          <p className="bagian__sub">{D.catatan_demo}</p>
        </div>
        <ol ref={stepper} className="ig-stepper sv-stepper">
          {D.tahap.map((t, i) => (
            <li key={t.singkat}>
              <button type="button" className="ig-langkah" aria-current={i === aktif ? 'step' : undefined} onClick={() => pilih(i)}>
                <span className="ig-langkah__nomor" aria-hidden="true">{String(i + 1)}</span>
                <span>
                  <span className="sr-only">{`Tahap ${i + 1}: `}</span>
                  {t.singkat}
                </span>
              </button>
            </li>
          ))}
        </ol>
        {D.tahap.map((t, i) => (
          <TahapDemo
            key={t.singkat}
            t={t}
            i={i}
            hidden={i !== aktif}
            judulRef={(node) => {
              judul.current[i] = node;
            }}
          />
        ))}
        <div className="ig-nav">
          <button type="button" className="tombol tombol--kedua" disabled={aktif === 0} onClick={() => pilih(aktif - 1)}>
            Sebelumnya
          </button>
          <button type="button" className="tombol tombol--utama" hidden={aktif === akhir} onClick={() => pilih(aktif + 1)}>
            Berikutnya
          </button>
          <a className="tombol tombol--utama" href="#hasil" hidden={aktif !== akhir}>
            <Icon name="panah" size={18} />
            Lihat Hasil Penelitian
          </a>
        </div>
      </div>
    </section>
  );
}

export default function SplineVol() {
  return (
    <>
      <header className="wadah ig-kepala">
        <a className="tautan-panah ig-kembali" href="/layanan/inference-solutions#portofolio">
          <Icon name="kiri" size={18} />
          Kembali ke Inference and Solutions
        </a>
        <div className="ig-kepala__baris">
          <h1>{D.judul}</h1>
          <div className="ig-aplikasi">
            <a className="tombol tombol--utama" href={D.video_url} target="_blank" rel="noopener">
              Tonton Video Demo
              <Icon name="eksternal" size={18} />
            </a>
          </div>
        </div>
        <p className="ig-kepala__sub">{D.deskripsi}</p>
        <ul className="ig-label">
          {D.label.map((l) => (
            <li key={l}>
              <span className="badge badge--simulasi">{l}</span>
            </li>
          ))}
        </ul>
        <div className="banner">
          <div className="banner__teks">
            <Icon name="peringatan" size={18} />
            <span>{D.disclaimer}</span>
          </div>
        </div>
      </header>
      <section className="bagian wadah" aria-labelledby="sv-j-konteks">
        <h2 id="sv-j-konteks">Mengapa mengukur volume dari citra?</h2>
        <ul className="alur">
          {D.konteks.map((k) => (
            <li key={k.judul}>
              <h3>{k.judul}</h3>
              <p className="teks-sekunder">{k.teks}</p>
            </li>
          ))}
        </ul>
      </section>
      <BagianDemo />
      <section className="bagian bagian--muda" id="hasil" aria-labelledby="sv-j-hasil">
        <div className="wadah">
          <h2 id="sv-j-hasil">Hasil penelitian yang dilaporkan</h2>
          <p className="bagian__sub">{D.hasil_pengantar}</p>
          <ul className="ig-metrik">
            {D.hasil.map((h) => (
              <li key={h.judul}>
                <h3>{h.judul}</h3>
                <p className="ig-metrik__nilai">{h.nilai}</p>
                <p>{h.metrik}</p>
                <p className="field__bantuan">{h.rincian}</p>
              </li>
            ))}
          </ul>
          <ul className="ig-daftar demo-catatan">
            {D.hasil_catatan.map((c) => <li key={c}>{c}</li>)}
          </ul>
          <details className="ig-lipat ig-lipat--lebar">
            <summary>Perbandingan dengan metode lain</summary>
            <p>{D.perbandingan_pengantar}</p>
            <table className="sv-tabel">
              <caption className="sr-only">Rata-rata galat relatif absolut per metode</caption>
              <thead>
                <tr><th scope="col">Metode</th><th scope="col">Rata-rata galat relatif</th></tr>
              </thead>
              <tbody>
                {D.perbandingan.map((p, i) => (
                  <tr key={p.metode} className={i === 0 ? 'sv-tabel__utama' : undefined}>
                    <th scope="row">{p.metode}</th>
                    <td>{p.nilai}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </div>
      </section>
      <section className="bagian wadah sv-perangkat" aria-labelledby="sv-j-perangkat">
        <div>
          <h2 id="sv-j-perangkat">Perangkat yang dipakai</h2>
          <ul className="ig-daftar">
            {D.perangkat.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>
        <figure className="sv-gui">
          <img src={image('splinevol-gui.webp')} alt={D.gui_alt} width={850} height={600} loading="lazy" />
          <figcaption>Antarmuka aplikasi penelitian.</figcaption>
        </figure>
      </section>
      <section className="bagian wadah demo-editorial" aria-labelledby="sv-j-batasan">
        <h2 id="sv-j-batasan">Batasan</h2>
        <ul className="ig-daftar">
          {D.batasan.map((b) => <li key={b}>{b}</li>)}
        </ul>
        <p className="demo-sumber"><strong>Sumber penelitian:</strong> {D.sumber} <i>Journal of Food Engineering, 333</i>, Article 111139.</p>
      </section>
    </>
  );
}
