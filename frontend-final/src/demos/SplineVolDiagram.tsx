/* Ilustrasi konseptual lima tahap SplineVol. Bentuk lemon sintetis; bukan citra atau data penelitian.
   Tahap 4 menggambar natural cubic spline yang benar-benar dihitung dari titik contoh pada tepi sintetis. */
import type { ReactNode } from 'react';

/** Tepi atas lemon sintetis, u ∈ [-1, 1] di sepanjang sumbu putar; ujung meruncing seperti puting lemon. */
function tepiLemon(u: number): number {
  const badan = Math.max(0, 1 - u * u);
  return 0.56 * badan ** 0.8 + 0.05 * Math.exp(-(((Math.abs(u) - 0.9) / 0.06) ** 2)) * badan ** 0.15;
}

/** Natural cubic spline (Burden & Faires; dipakai penelitian): koefisien per segmen untuk titik berurutan menurut x. */
export function splineNatural(xs: number[], ys: number[]): (x: number) => number {
  const n = xs.length - 1;
  const h = xs.slice(0, n).map((x, i) => (xs[i + 1] as number) - x);
  const a = ys;
  const at = (arr: number[], i: number) => arr[i] as number;
  const alfa = Array.from({ length: n }, (_, i) => (i === 0 ? 0
    : (3 / at(h, i)) * (at(a, i + 1) - at(a, i)) - (3 / at(h, i - 1)) * (at(a, i) - at(a, i - 1))));
  const l = new Array<number>(n + 1).fill(1);
  const mu = new Array<number>(n + 1).fill(0);
  const z = new Array<number>(n + 1).fill(0);
  for (let i = 1; i < n; i++) {
    l[i] = 2 * (at(xs, i + 1) - at(xs, i - 1)) - at(h, i - 1) * at(mu, i - 1);
    mu[i] = at(h, i) / at(l, i);
    z[i] = (at(alfa, i) - at(h, i - 1) * at(z, i - 1)) / at(l, i);
  }
  const c = new Array<number>(n + 1).fill(0);
  const b = new Array<number>(n).fill(0);
  const d = new Array<number>(n).fill(0);
  for (let j = n - 1; j >= 0; j--) {
    c[j] = at(z, j) - at(mu, j) * at(c, j + 1);
    b[j] = (at(a, j + 1) - at(a, j)) / at(h, j) - (at(h, j) * (at(c, j + 1) + 2 * at(c, j))) / 3;
    d[j] = (at(c, j + 1) - at(c, j)) / (3 * at(h, j));
  }
  return (x: number) => {
    let j = 0;
    while (j < n - 1 && x > at(xs, j + 1)) j++;
    const t = x - at(xs, j);
    return at(a, j) + at(b, j) * t + at(c, j) * t * t + at(d, j) * t * t * t;
  };
}

/** Polyline halus dari fungsi y(u); `arah` -1 mencerminkan ke bawah sumbu. */
function jalur(f: (u: number) => number, x0: number, lebar: number, sumbu: number, skala: number, arah: 1 | -1 = 1, sampel = 120): string {
  return Array.from({ length: sampel + 1 }, (_, i) => {
    const u = -1 + (2 * i) / sampel;
    return `${(x0 + ((u + 1) / 2) * lebar).toFixed(1)} ${(sumbu - arah * f(u) * skala).toFixed(1)}`;
  }).join(' L ');
}

interface Props { tahap: number; label: string }

function Akuisisi() {
  return (
    <>
      <rect className="sv-kotak" x="250" y="40" width="380" height="500" rx="12" />
      <text className="sv-teks" x="440" y="580" textAnchor="middle">Kotak hitam 50 × 50 × 50 cm</text>
      <g className="sv-kamera">
        <rect x="395" y="62" width="90" height="48" rx="8" />
        <circle cx="440" cy="116" r="16" />
      </g>
      <path className="sv-pandang" d="M440 132 L360 430 M440 132 L520 430" />
      <g className="sv-lampu">
        <circle cx="290" cy="92" r="16" />
        <circle cx="590" cy="92" r="16" />
        <path d="M290 116v22M276 112l-12 16M304 112l12 16M590 116v22M576 112l-12 16M604 112l12 16" />
      </g>
      <ellipse className="sv-objek" cx="440" cy="452" rx="74" ry="42" />
      <g className="sv-ukur">
        <path d="M614 132 V 448" />
        <path d="M606 142 614 128 622 142M606 438 614 452 622 438" />
      </g>
      <text className="sv-teks sv-teks--terang" x="602" y="300" textAnchor="end">±50 cm</text>
      <text className="sv-teks" x="440" y="30" textAnchor="middle">Kamera USB</text>
      <text className="sv-teks sv-teks--terang" x="310" y="172" textAnchor="middle">LED 5 W</text>
      <path className="sv-kabel" d="M485 86 C 600 20, 700 40, 760 330" />
      <g className="sv-laptop">
        <rect x="690" y="330" width="200" height="130" rx="8" />
        <path d="M670 470 h240 l-18 24 h-204 z" />
      </g>
      <text className="sv-teks" x="790" y="530" textAnchor="middle">Laptop</text>
    </>
  );
}

function Panel({ x, y, judul, children }: { x: number; y: number; judul: string; children: ReactNode }) {
  return (
    <g>
      <g transform={`translate(${x} ${y})`}>{children}</g>
      <text className="sv-teks" x={x + 100} y={y + 186} textAnchor="middle">{judul}</text>
    </g>
  );
}

function PraPengolahan() {
  return (
    <>
      <defs>
        <filter id="sv-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <Panel x={30} y={150} judul="Citra RGB">
        <rect className="sv-latar" width="200" height="150" rx="8" />
        <ellipse cx="100" cy="75" rx="56" ry="38" className="sv-objek" />
      </Panel>
      <Panel x={260} y={150} judul="Kanal S">
        <rect width="200" height="150" rx="8" fill="#1E2A38" />
        <ellipse cx="100" cy="75" rx="56" ry="38" fill="#B9C2CC" />
      </Panel>
      <Panel x={490} y={150} judul="Kanal V">
        <rect width="200" height="150" rx="8" fill="#3A4654" />
        <ellipse cx="100" cy="75" rx="56" ry="38" fill="#F4F6F8" />
      </Panel>
      <Panel x={730} y={150} judul="Grayscale halus">
        <rect width="200" height="150" rx="8" fill="#26313E" />
        <ellipse cx="100" cy="75" rx="56" ry="38" fill="#E2E6EA" filter="url(#sv-blur)" />
      </Panel>
      <path className="sv-panah" d="M690 225 h30 M712 217 l8 8 -8 8" />
      <text className="sv-rumus" x="480" y="430" textAnchor="middle">Gr = 0,3 S + 0,7 V</text>
      <text className="sv-teks sv-teks--sekunder" x="480" y="470" textAnchor="middle">lalu filter Gaussian 15 × 15</text>
      <text className="sv-teks sv-teks--sekunder" x="480" y="100" textAnchor="middle">RGB → HSV: objek paling kontras pada kanal S dan V</text>
    </>
  );
}

const BINTIK_LUAR = [[30, 30], [168, 120], [150, 24], [40, 128]];
const BINTIK_DALAM = [[86, 66], [118, 84], [104, 58]];

function Segmentasi() {
  return (
    <>
      <Panel x={60} y={170} judul="Grayscale">
        <rect width="200" height="150" rx="8" fill="#26313E" />
        <ellipse cx="100" cy="75" rx="56" ry="38" fill="#C9D0D7" />
      </Panel>
      <Panel x={380} y={170} judul="Thresholding Otsu">
        <rect width="200" height="150" rx="8" fill="#000" />
        <ellipse cx="100" cy="75" rx="56" ry="38" fill="#fff" />
        {BINTIK_LUAR.map(([x, y]) => <rect key={`l${x}`} x={x} y={y} width="7" height="7" fill="#fff" />)}
        {BINTIK_DALAM.map(([x, y]) => <rect key={`d${x}`} x={x} y={y} width="7" height="7" fill="#000" />)}
        <ellipse className="sv-sorot" cx="100" cy="75" rx="86" ry="66" />
      </Panel>
      <Panel x={700} y={170} judul="Opening + closing">
        <rect width="200" height="150" rx="8" fill="#000" />
        <ellipse cx="100" cy="75" rx="56" ry="38" fill="#fff" />
      </Panel>
      <path className="sv-panah" d="M270 245 h96 M358 237 l8 8 -8 8 M590 245 h96 M678 237 l8 8 -8 8" />
      <text className="sv-teks sv-teks--sekunder" x="480" y="110" textAnchor="middle">Piksel objek = putih (1), latar = hitam (0)</text>
      <text className="sv-teks sv-teks--sekunder" x="480" y="450" textAnchor="middle">Kernel elips 5 × 5 membersihkan bintik</text>
    </>
  );
}

const X0 = 120;
const LEBAR = 720;

function Spline() {
  const sumbu = 470;
  const skala = 440;
  const titikU = Array.from({ length: 9 }, (_, i) => -1 + i / 4);
  const xs = titikU.map((u) => X0 + ((u + 1) / 2) * LEBAR);
  const ys = titikU.map((u) => tepiLemon(u) * skala);
  const s = splineNatural(xs, ys);
  const kurva = Array.from({ length: 181 }, (_, i) => {
    const x = X0 + (i / 180) * LEBAR;
    return `${x.toFixed(1)} ${(sumbu - s(x)).toFixed(1)}`;
  }).join(' L ');
  return (
    <>
      <path className="sv-sumbu" d={`M${X0 - 40} ${sumbu} H ${X0 + LEBAR + 50}`} />
      <path className="sv-sumbu-panah" d={`M${X0 + LEBAR + 40} ${sumbu - 8} l10 8 -10 8`} />
      <text className="sv-teks" x={X0 + LEBAR + 30} y={sumbu + 40} textAnchor="end">sumbu putar (x)</text>
      <path className="sv-tepi" d={`M ${jalur(tepiLemon, X0, LEBAR, sumbu, skala)}`} />
      <path className="sv-spline" d={`M ${kurva}`} />
      {xs.map((x, i) => <circle key={x} className="sv-titik" cx={x} cy={sumbu - (ys[i] as number)} r="9" />)}
      <text className="sv-teks sv-teks--biru" x="560" y="200">S(x): kubik per segmen</text>
    </>
  );
}

function Integrasi() {
  const sumbu = 300;
  const skala = 380;
  const atas = jalur(tepiLemon, X0, LEBAR, sumbu, skala, 1);
  const bawah = jalur(tepiLemon, X0, LEBAR, sumbu, skala, -1).split(' L ').reverse().join(' L ');
  const irisan = [-0.55, 0, 0.55].map((u) => ({ x: X0 + ((u + 1) / 2) * LEBAR, r: tepiLemon(u) * skala }));
  return (
    <>
      <path className="sv-benda" d={`M ${atas} L ${bawah} Z`} />
      {irisan.map((i) => <ellipse key={i.x} className="sv-irisan" cx={i.x} cy={sumbu} rx={i.r * 0.24} ry={i.r} />)}
      <path className="sv-sumbu" d={`M${X0 - 40} ${sumbu} H ${X0 + LEBAR + 60}`} />
      <defs>
        <marker id="sv-ujung-putar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" className="sv-ujung" />
        </marker>
      </defs>
      <path className="sv-putar" markerEnd="url(#sv-ujung-putar)" d={`M ${X0 + LEBAR + 28} ${sumbu - 46} A 18 46 0 0 1 ${X0 + LEBAR + 26} ${sumbu + 46}`} />
      <text className="sv-rumus" x="480" y="580" textAnchor="middle">V = π ∫ S(x)² dx</text>
    </>
  );
}

const TAHAP = [Akuisisi, PraPengolahan, Segmentasi, Spline, Integrasi];

export default function SplineVolDiagram({ tahap, label }: Props) {
  const Isi = TAHAP[tahap];
  return (
    <svg className="ig-svg sv-svg" viewBox="0 0 960 600" role="img" aria-label={label}>
      {Isi && <Isi />}
    </svg>
  );
}
