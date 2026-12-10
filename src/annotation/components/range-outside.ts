import type { AnnotationComponent } from '../registry';
import { selectRange, selectRows } from '../utils';
import { highlight } from './highlight';
import { range } from './range';

const outside = (value: number, [lower, upper]: [number, number]) => value < lower || value > upper;

export const rangeOutside: AnnotationComponent<'rangeOutside'> = {
  g2: (annotations, context) =>
    annotations.flatMap((annotation) => {
      const { mapping, chartType } = context;
      const rows = selectRows(mapping.data, annotation.data);
      const { reference, bounds } = range.createReference(annotation, context, rows);
      return [
        ...reference,
        ...selectRange(rows, mapping.y, bounds, outside).flatMap((row) =>
          highlight.create(
            {
              data: [row],
              label: annotation.label ?? `Outside range: ${row[mapping.y]}`,
              style: annotation.style,
            },
            chartType === 'line' ? 'observation' : true,
          ),
        ),
      ];
    }),
  table: (annotations, { data }) =>
    annotations.flatMap((annotation) => {
      const { field, row, column } = annotation.data;
      return selectRange(selectRows(data, row), field, annotation.range, outside).flatMap((row) =>
        highlight.create({
          data: [{ row, column }],
          label: annotation.label ?? `Outside range: ${row[field]}`,
          style: annotation.style,
        }),
      );
    }),
};
