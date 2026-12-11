import type { AnnotationComponent } from '../registry';
import type { G2AnnotationContext } from '../runtime';
import { selectRows } from '../utils';
import { highlight } from './highlight';

export const last: AnnotationComponent<'last', 'g2'> = {
  g2: (annotations, { mapping }) =>
    annotations.flatMap((annotation) => {
      const { series, y } = mapping;
      const automatic = annotation.data === undefined;
      const targets = automatic
        ? finalObservations(mapping)
        : selectRows(mapping.data, annotation.data).slice(-1);
      return targets.flatMap((row) =>
        highlight.create({
          data: [row],
          label: annotation.label ?? `${automatic && series ? row[series] : 'Last'}: ${row[y]}`,
          style: annotation.style,
        }),
      );
    }),
};

/** Without a series field all rows belong to the same group. */
function finalObservations<T extends object>({
  data,
  series,
  x,
  y,
}: G2AnnotationContext<T>['mapping']) {
  const ends = new Map<unknown, T>();
  for (const row of data) {
    const xValue = row[x];
    if (
      xValue == null ||
      (typeof xValue === 'number' && !Number.isFinite(xValue)) ||
      !Number.isFinite(row[y])
    )
      continue;
    ends.set(series ? row[series] : undefined, row);
  }
  return [...ends.values()];
}
