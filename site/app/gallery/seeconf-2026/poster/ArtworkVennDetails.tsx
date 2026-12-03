import type { VennConfig } from '../../../../../src';
import type { ArtworkTheme } from './artwork-templates';

export function ArtworkVennDetails({ config, theme }: { config: VennConfig; theme: ArtworkTheme }) {
  const rows = config.data.map((row) => ({
    ...row,
    sets: Array.isArray(row.sets) ? row.sets : row.sets.split(',').map((set) => set.trim()),
  }));
  const sets = rows.filter((row) => row.sets.length === 1);
  const intersections = rows.filter((row) => row.sets.length > 1);

  return (
    <div className="artwork-venn-details">
      <ul className="artwork-venn-sets" aria-label="集合与总量">
        {sets.map((row, index) => (
          <li key={row.sets[0]}>
            <span
              className="artwork-venn-swatch"
              style={{ backgroundColor: theme.tokens?.category10?.[index] }}
              aria-hidden="true"
            />
            <div>
              <p className="text-pretty">
                <span className="artwork-venn-key">{row.sets[0]}</span>
                {row.label || row.sets[0]}
              </p>
              <p className="artwork-venn-value tabular-nums">{row.value.toLocaleString('zh-CN')}</p>
            </div>
          </li>
        ))}
      </ul>
      <dl className="artwork-venn-intersections" aria-label="交集数量">
        {intersections.map((row) => (
          <div key={row.sets.join(',')}>
            <dt>{row.sets.join(' ∩ ')}</dt>
            <dd className="tabular-nums">{row.value.toLocaleString('zh-CN')}</dd>
          </div>
        ))}
      </dl>
      <p className="artwork-venn-note text-pretty">
        圆面积表示集合总量；两两交集包含三重交集，不可直接相加作为总量。
      </p>
    </div>
  );
}
