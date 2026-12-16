import type { AnnotationData } from '../../types/annotation';
import type { AnnotationComponent } from '../registry';
import { getOwnField } from '../utils';
import { path } from './path';

/** Only an unambiguous two-observation, two-group category can form a pair. */
export function getDumbbellPairs<T extends object>(
  data: readonly T[],
  category: string,
  series: string,
): [T, T][] {
  const categories = new Map<string, T[]>();
  for (const row of data) {
    const key = getOwnField(row, category);
    if (typeof key !== 'string') continue;
    const rows = categories.get(key) ?? [];
    rows.push(row);
    categories.set(key, rows);
  }
  const pairs: [T, T][] = [];
  for (const rows of categories.values()) {
    if (rows.length !== 2) continue;
    const [a, b] = rows;
    const first = getOwnField(a, series);
    const second = getOwnField(b, series);
    if (typeof first === 'string' && typeof second === 'string' && first !== second)
      pairs.push(first < second ? [a, b] : [b, a]);
  }
  return pairs;
}

export const dumbbell: AnnotationComponent<'dumbbell'> = {
  g2: (annotations, { mapping, defaults }) => {
    const { x, y, series, data } = mapping;
    if (!series) return [];
    const pairs = getDumbbellPairs(data, y, series).filter(([a, b]) => a[x] !== b[x]);
    return annotations.flatMap(({ style }) =>
      pairs.flatMap(([a, b]) =>
        path.create({
          data: [a, b].map(
            (row) => ({ [y]: row[y], [series]: row[series] }) as AnnotationData<typeof row>,
          ),
          label: '',
          style: { stroke: defaults.labels.path.fill, lineWidth: 1.5, ...style },
        }),
      ),
    );
  },
};
