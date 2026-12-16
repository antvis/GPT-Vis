import { cellEndpointLabels } from '../label';
import type { AnnotationComponent } from '../registry';
import { selectRows } from '../utils';
import { highlight } from './highlight';

export const first: AnnotationComponent<'first', 'g2'> = {
  g2: (annotations, { chartType, mapping }) =>
    annotations.flatMap((annotation) => {
      const rows = selectRows(mapping, annotation.data);
      return rows.slice(0, 1).flatMap((row) => {
        const highlights = highlight.create({
          scope: 'observation',
          data: [row],
          label:
            annotation.label ??
            (chartType === 'heatmap' ? 'First' : `First: ${row[mapping.value ?? mapping.y]}`),
          style: annotation.style,
        });
        if (chartType === 'heatmap') highlights.forEach((item) => cellEndpointLabels.add(item));
        return highlights;
      });
    }),
};
