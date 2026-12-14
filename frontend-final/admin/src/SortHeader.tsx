import { Icon } from '../../src/shared/ui';

export type ArahUrut = 'asc' | 'desc';

export default function SortHeader({ label, arah, onClick }: { label: string; arah?: ArahUrut | undefined; onClick: () => void }) {
  return (
    <th scope="col" aria-sort={arah === 'asc' ? 'ascending' : arah === 'desc' ? 'descending' : undefined}>
      <button type="button" className="tabel__urut" onClick={onClick}>
        {label}
        <span data-arah={arah}><Icon name="bawah" size={16} /></span>
      </button>
    </th>
  );
}
