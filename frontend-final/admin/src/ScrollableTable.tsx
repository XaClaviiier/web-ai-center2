import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

export default function ScrollableTable({ label, className, sortable, children }: {
  label: string;
  className?: string;
  sortable: boolean;
  children: ReactNode;
}) {
  const wadah = useRef<HTMLDivElement>(null);
  const petunjuk = useId();
  const [melebar, setMelebar] = useState(false);

  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    const ukur = () => setMelebar(el.scrollWidth > el.clientWidth);
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(el);
    if (el.firstElementChild) pengamat.observe(el.firstElementChild);
    ukur();
    return () => pengamat.disconnect();
  }, []);

  return (
    <>
      {melebar && (
        <p className="tabel-petunjuk" id={petunjuk}>
          Geser tabel ke samping untuk melihat kolom lain.{sortable && ' Pilih judul kolom berpanah untuk mengurutkan.'}
        </p>
      )}
      <div className={className ? `tabel-wadah ${className}` : 'tabel-wadah'} role="region" tabIndex={0}
        aria-label={label} aria-describedby={melebar ? petunjuk : undefined} ref={wadah}>
        {children}
      </div>
    </>
  );
}
