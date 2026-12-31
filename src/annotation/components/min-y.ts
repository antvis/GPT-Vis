import type { AnnotationComponent } from '../registry';
import { formatNumber, selectExtreme, selectRows } from '../utils';
import { highlight } from './highlight';

export const minY: AnnotationComponent<'minY', 'g2'> = {
  g2: (annotations, { mapping, locale }) =>
    annotations.flatMap((annotation) =>
      selectExtreme(selectRows(mapping.data, annotation.data), mapping.y, false, false).flatMap(
        (row) =>
          highlight.create({
            scope: 'observation',
            labelRole: 'value',
            data: [row],
            label:
              annotation.label ??
              `Min Y: ${formatNumber(row[mapping.y], annotation.format, locale)}`,
            style: annotation.style,
          }),
      ),
    ),
};
