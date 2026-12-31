import type { AnnotationComponent } from '../registry';
import { formatNumber, selectExtreme, selectRows } from '../utils';
import { highlight } from './highlight';

export const maxY: AnnotationComponent<'maxY', 'g2'> = {
  g2: (annotations, { mapping, locale }) =>
    annotations.flatMap((annotation) =>
      selectExtreme(selectRows(mapping.data, annotation.data), mapping.y, true, false).flatMap(
        (row) =>
          highlight.create({
            scope: 'observation',
            labelRole: 'value',
            data: [row],
            label:
              annotation.label ??
              `Max Y: ${formatNumber(row[mapping.y], annotation.format, locale)}`,
            style: annotation.style,
          }),
      ),
    ),
};
