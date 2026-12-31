import { cellEndpointLabels } from '../label';
import type { AnnotationComponent } from '../registry';
import { formatNumber, selectRows } from '../utils';
import { highlight } from './highlight';

export const first: AnnotationComponent<'first', 'g2'> = {
  g2: (annotations, { chartType, mapping, locale }) =>
    annotations.flatMap((annotation) => {
      const rows = selectRows(mapping, annotation.data);
      return rows.slice(0, 1).flatMap((row) => {
        const highlights = highlight.create({
          scope: 'observation',
          labelRole: 'value',
          data: [row],
          label:
            annotation.label ??
            (chartType === 'heatmap'
              ? 'First'
              : `First: ${formatNumber(row[mapping.value ?? mapping.y], annotation.format, locale)}`),
          style: annotation.style,
        });
        if (chartType === 'heatmap') highlights.forEach((item) => cellEndpointLabels.add(item));
        return highlights;
      });
    }),
};
