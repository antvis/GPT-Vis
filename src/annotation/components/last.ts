import { cellEndpointLabels } from '../label';
import type { AnnotationComponent } from '../registry';
import type { G2AnnotationContext } from '../runtime';
import { formatNumber, selectRows } from '../utils';
import { highlight } from './highlight';

export const last: AnnotationComponent<'last', 'g2'> = {
  g2: (annotations, { chartType, mapping, locale }) =>
    annotations.flatMap((annotation) => {
      const { series, y } = mapping;
      const heatmap = chartType === 'heatmap';
      const automatic = annotation.data === undefined;
      const targets =
        automatic && !heatmap
          ? finalObservations(mapping)
          : selectRows(mapping, annotation.data).slice(-1);
      return targets.flatMap((row) => {
        const highlights = highlight.create({
          scope: 'observation',
          labelRole: 'value',
          data: [row],
          label:
            annotation.label ??
            (heatmap
              ? 'Last'
              : `${automatic && series ? row[series] : 'Last'}: ${formatNumber(row[y], annotation.format, locale)}`),
          style: annotation.style,
        });
        if (heatmap) highlights.forEach((item) => cellEndpointLabels.add(item));
        return highlights;
      });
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
