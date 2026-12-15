/** Template gambar kosong admin: bingkai biru muda dengan ikon garis, bukan blok gelap. */
export default function GambarKosong({ jenis = 'gambar', className = '', label }: {
  jenis?: 'gambar' | 'orang';
  className?: string;
  label: string;
}) {
  return (
    <span className={`gambar-kosong ${className}`.trim()} role="img" aria-label={label}>
      <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        {jenis === 'orang' ? (
          <>
            <circle cx="24" cy="18" r="8" />
            <path d="M10 40c1.5-8 7-12 14-12s12.5 4 14 12" />
          </>
        ) : (
          <>
            <rect x="7" y="10" width="34" height="28" rx="3" />
            <circle cx="17" cy="19" r="3.5" />
            <path d="m8 35 11-11 8 8 5-5 9 9" />
          </>
        )}
      </svg>
    </span>
  );
}
