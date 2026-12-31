import type { AnnotationComponent } from '../registry';
import { formatNumber, selectExtreme, selectRows } from '../utils';
import { highlight } from './highlight';

export const minX: AnnotationComponent<'minX', 'g2'> = {
  g2: (annotations, { mapping, locale }) =>
    annotations.flatMap((annotation) =>
      selectExtreme(selectRows(mapping.data, annotation.data), mapping.x, false, true).flatMap(
        (row) =>
          highlight.create({
            scope: 'observation',
            labelRole: 'value',
            data: [row],
            label:
              annotation.label ??
              `Min X: ${formatNumber(row[mapping.x], annotation.format, locale, mapping.x)}`,
            style: annotation.style,
          }),
      ),
    ),
};
