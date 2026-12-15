/* Carousel loop tanpa akhir: geser sampai kartu berikutnya tepat di tengah selama 5 detik, diam 2 detik, ulangi.
   Setelah kartu terakhir, gerak berlanjut ke kartu pertama tanpa mundur. Kontainer scroll native (swipe dan
   scroll manual tetap jalan); set kartu digandakan dan posisi dipindah tepat satu set saat melewati batas,
   sehingga loop tidak terlihat reset. Gerak otomatis berhenti saat hover, fokus keyboard, sentuhan,
   tab tersembunyi, atau di luar layar; reduced motion tidak menggerakkan otomatis. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { konten } from '../shared/content';
import { PortfolioCard } from './Common';

const GERAK_MS = 5000;
const DIAM_MS = 2000;
/* Lima salinan: posisi dijaga di salinan ketiga (indeks 2), dua salinan penyangga di tiap sisi agar geser cepat tidak pernah mencapai ujung track. */
const SALINAN_MIN = 5;

const lembut = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (listener) => {
      const media = matchMedia(query);
      media.addEventListener('change', listener);
      return () => media.removeEventListener('change', listener);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}

export interface LoopItem { key: string; isi: ReactNode }

export default function LoopCarousel({ items, label }: { items: LoopItem[]; label: string }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [salinan, setSalinan] = useState(SALINAN_MIN);
  const [disorot, setDisorot] = useState(false);
  const [difokus, setDifokus] = useState(false);
  const [disentuh, setDisentuh] = useState(false);
  const [terlihat, setTerlihat] = useState(true);
  const kurangGerak = useMedia('(prefers-reduced-motion: reduce)');
  const loop = items.length > 1;
  const asli = loop ? 2 : 0;
  const jumlahSalinan = loop ? salinan : 1;

  // Garis waktu disimpan di ref agar jeda melanjutkan dari titik yang sama tanpa lompatan.
  // `geser`: selisih posisi visual terhadap scrollLeft selama gerak otomatis (transform sub-piksel).
  const waktu = useRef({ fase: 'gerak' as 'gerak' | 'diam', jalan: 0, awal: 0, tujuan: 0, siap: false, manual: false, posisiKita: -1, lebar: 0, geser: 0 });

  /** Titik scroll yang menaruh tiap kartu salinan pertama di tengah viewport, dan lebar satu set, dari tata letak aktual. */
  const ukur = useCallback(() => {
    const t = track.current;
    const el = viewport.current;
    if (!t || !el || !loop) return null;
    const kartu = Array.from(t.children as HTMLCollectionOf<HTMLElement>);
    const dasar = kartu[0]?.offsetLeft;
    const awalSet2 = kartu[items.length]?.offsetLeft;
    if (dasar === undefined || awalSet2 === undefined) return null;
    const lebarSet = awalSet2 - dasar;
    const titik = kartu.slice(0, items.length).map((k) => k.offsetLeft - dasar - (el.clientWidth - k.offsetWidth) / 2);
    return { lebarSet, titik };
  }, [items.length, loop]);

  const geserKe = (el: HTMLElement, x: number) => {
    waktu.current.posisiKita = x;
    el.scrollLeft = x;
  };

  /** Gerak otomatis lewat transform: scrollLeft dibulatkan ke piksel, transform tidak, sehingga kurva tetap halus. */
  const tampilkan = (el: HTMLElement, x: number) => {
    const w = waktu.current;
    w.geser = x - el.scrollLeft;
    if (track.current) track.current.style.transform = `translate3d(${-w.geser}px, 0, 0)`;
  };

  /** Pindahkan selisih transform ke scrollLeft dalam frame yang sama: posisi visual tetap, swipe native siap dipakai. */
  const komit = (el: HTMLElement) => {
    const w = waktu.current;
    if (w.geser === 0) return;
    geserKe(el, el.scrollLeft + w.geser);
    w.geser = 0;
    if (track.current) track.current.style.transform = '';
  };

  /** Jaga posisi di salinan tengah (indeks 2); isi identik sehingga perpindahan satu set tidak terlihat. */
  const normalkan = useCallback(() => {
    const el = viewport.current;
    const u = ukur();
    if (!el || !u || u.lebarSet <= 0) return;
    let x = el.scrollLeft;
    while (x >= 3 * u.lebarSet) x -= u.lebarSet;
    while (x < 2 * u.lebarSet) x += u.lebarSet;
    if (Math.abs(x - el.scrollLeft) > 0.5) geserKe(el, x);
  }, [ukur]);

  /** Titik kartu berikutnya setelah posisi x (dalam koordinat scroll). */
  const berikutnya = useCallback((x: number, arah: 1 | -1 = 1) => {
    const u = ukur();
    if (!u) return x;
    const semua: number[] = [];
    for (let s = 0; s < jumlahSalinan; s++) for (const p of u.titik) semua.push(p + s * u.lebarSet);
    return arah === 1 ? (semua.find((p) => p > x + 1) ?? x) : ([...semua].reverse().find((p) => p < x - 1) ?? x);
  }, [jumlahSalinan, ukur]);

  // Salinan cukup untuk menutup viewport di kedua sisi salinan tengah; posisi awal di salinan tengah.
  useLayoutEffect(() => {
    const el = viewport.current;
    if (!el || !loop) return;
    const atur = () => {
      const u = ukur();
      if (!u || u.lebarSet <= 0) return;
      const butuh = Math.max(SALINAN_MIN, 4 + Math.ceil(el.clientWidth / u.lebarSet));
      if (butuh !== salinan) setSalinan(butuh);
      const w = waktu.current;
      if (!w.siap) {
        geserKe(el, 2 * u.lebarSet + (u.titik[0] ?? 0));
        w.siap = true;
        w.lebar = el.clientWidth;
      } else if (el.clientWidth !== w.lebar) {
        komit(el);
        w.lebar = el.clientWidth;
        // Ukuran berubah: kembali ke titik kartu terdekat agar kartu aktif tetap di tengah.
        const relatif = el.scrollLeft - 2 * u.lebarSet;
        const calon = u.titik.flatMap((p) => [p - u.lebarSet, p, p + u.lebarSet]);
        const dekat = calon.reduce((a, b) => (Math.abs(b - relatif) < Math.abs(a - relatif) ? b : a));
        geserKe(el, 2 * u.lebarSet + dekat);
        w.fase = 'diam';
        w.jalan = 0;
      }
    };
    atur();
    const ro = new ResizeObserver(atur);
    ro.observe(el);
    return () => ro.disconnect();
  }, [items.length, loop, salinan, ukur]);

  // Sentuhan: gerak otomatis ditahan sejak jari menyentuh sampai momentum dan snap selesai,
  // agar transform tidak bentrok dengan scroll native dan snap sempat bekerja.
  const jari = useRef(false);
  const sesiSentuh = useRef(false);
  const timerLepas = useRef(0);
  const lepasSentuh = useCallback(() => {
    window.clearTimeout(timerLepas.current);
    timerLepas.current = window.setTimeout(() => {
      if (jari.current) return;
      sesiSentuh.current = false;
      setDisentuh(false);
    }, 300);
  }, []);
  useEffect(() => () => window.clearTimeout(timerLepas.current), []);

  // Scroll yang bukan dari animasi = interaksi manual. Mendekati tepi track dirapikan seketika (satu set, tak terlihat);
  // setelah reda dirapikan lagi ke salinan tengah dan siklus mulai dari fase diam.
  useEffect(() => {
    const el = viewport.current;
    if (!el || !loop) return;
    let reda = 0;
    const onScroll = () => {
      const w = waktu.current;
      if (Math.abs(el.scrollLeft - w.posisiKita) > 1) w.manual = true;
      const u = ukur();
      if (u && (el.scrollLeft < u.lebarSet || el.scrollLeft > (jumlahSalinan - 1) * u.lebarSet - el.clientWidth)) normalkan();
      if (sesiSentuh.current && !jari.current) lepasSentuh();
      window.clearTimeout(reda);
      reda = window.setTimeout(() => {
        if (!w.manual) return;
        normalkan();
        w.manual = false;
        w.fase = 'diam';
        w.jalan = 0;
        w.posisiKita = el.scrollLeft;
      }, 180);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      window.clearTimeout(reda);
    };
  }, [jumlahSalinan, lepasSentuh, loop, normalkan, ukur]);

  // Di luar layar tidak perlu menggerakkan apa pun. Tab tersembunyi sudah menghentikan rAF, dan selang frame dibatasi.
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const io = new IntersectionObserver((entri) => setTerlihat(entri.some((e) => e.isIntersecting)));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Salinan bisa tampil di viewport, jadi harus tetap bisa diklik. Tetap disembunyikan dari teknologi bantu
  // dan dikeluarkan dari urutan Tab agar pembaca layar dan keyboard hanya menemui set asli.
  useEffect(() => {
    track.current?.querySelectorAll('.loop__item[aria-hidden] :is(a, button, input, select, textarea, [tabindex])')
      .forEach((el) => el.setAttribute('tabindex', '-1'));
  }, [jumlahSalinan, items]);

  const aktif = loop && !kurangGerak && !disorot && !difokus && !disentuh && terlihat;

  useEffect(() => {
    const el = viewport.current;
    if (!el || !aktif) return;
    const w = waktu.current;
    let raf = 0;
    let sebelum: number | null = null;
    const mulaiGerak = () => {
      w.fase = 'gerak';
      w.jalan = 0;
      w.awal = el.scrollLeft;
      w.tujuan = berikutnya(w.awal);
    };
    if (w.fase === 'gerak' && w.tujuan === w.awal) mulaiGerak();
    el.dataset.bergerak = '';
    const frame = (now: number) => {
      // Batasi selang antar-frame agar frame yang tertunda tidak menjadi lompatan.
      const dt = sebelum === null ? 0 : Math.min(now - sebelum, 100);
      sebelum = now;
      w.jalan += dt;
      if (w.fase === 'gerak') {
        const p = Math.min(w.jalan / GERAK_MS, 1);
        tampilkan(el, w.awal + (w.tujuan - w.awal) * lembut(p));
        if (p === 1) {
          komit(el);
          normalkan();
          w.fase = 'diam';
          w.jalan = 0;
        }
      } else if (w.jalan >= DIAM_MS) {
        mulaiGerak();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    // Jeda di tengah gerak tidak mengubah garis waktu: posisi tetap, gerak dilanjutkan dari progres yang sama.
    // Scroll manual selama jeda mengatur ulang ke fase diam lewat handler scroll.
    return () => {
      cancelAnimationFrame(raf);
      komit(el);
      delete el.dataset.bergerak;
    };
  }, [aktif, berikutnya, normalkan]);

  return (
    <div
      className="loop"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setDisorot(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setDisorot(false)}
      onFocus={() => setDifokus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setDifokus(false);
      }}
    >
      <div
        className="loop__viewport"
        ref={viewport}
        tabIndex={0}
        aria-label={`${label}, geser untuk melihat kartu lain`}
        onTouchStart={() => {
          jari.current = true;
          sesiSentuh.current = true;
          window.clearTimeout(timerLepas.current);
          setDisentuh(true);
        }}
        onTouchEnd={() => {
          jari.current = false;
          lepasSentuh();
        }}
        onTouchCancel={() => {
          jari.current = false;
          lepasSentuh();
        }}
      >
        <ul className="loop__track" ref={track}>
          {Array.from({ length: jumlahSalinan }, (_, s) => items.map((item) => (
            <li key={`${s}-${item.key}`} className="loop__item" aria-hidden={s !== asli || undefined}>
              {item.isi}
            </li>
          )))}
        </ul>
      </div>
    </div>
  );
}

/** Island "Jelajahi Portofolio Kami" di Inference: kartu dari `konten.inference.portofolio`. */
export function PortfolioCarousel() {
  return (
    <LoopCarousel
      label="Portofolio contoh aplikasi"
      items={konten.inference.portofolio.map((p) => ({ key: p.href, isi: <PortfolioCard portfolio={p} /> }))}
    />
  );
}
