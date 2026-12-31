import type { AnnotationComponent } from '../registry';
import { formatNumber, selectLocalExtrema, selectRows } from '../utils';
import { highlight } from './highlight';

export const valley: AnnotationComponent<'valley', 'g2'> = {
  g2: (annotations, { mapping, locale }) =>
    annotations.flatMap((annotation) => {
      const selected = new Set(selectRows(mapping.data, annotation.data));
      return selectLocalExtrema(mapping.data, mapping.y, false, mapping.series, annotation)
        .filter((row) => selected.has(row))
        .flatMap((row) =>
          highlight.create({
            scope: 'observation',
            labelRole: 'value',
            data: [row],
            label:
              annotation.label ??
              `Valley: ${formatNumber(row[mapping.y], annotation.format, locale)}`,
            style: annotation.style,
          }),
        );
    }),
};
