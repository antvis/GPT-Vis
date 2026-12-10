import type { AnnotationComponent } from '../registry';
import { selectRange, selectRows } from '../utils';
import { highlight } from './highlight';
import { range } from './range';

const inside = (value: number, [lower, upper]: [number, number]) =>
  value >= lower && value <= upper;

export const rangeInside: AnnotationComponent<'rangeInside'> = {
  g2: (annotations, context) =>
    annotations.flatMap((annotation) => {
      const { mapping, chartType } = context;
      const rows = selectRows(mapping.data, annotation.data);
      const { reference, bounds } = range.createReference(annotation, context, rows);
      return [
        ...reference,
        ...selectRange(rows, mapping.y, bounds, inside).flatMap((row) =>
          highlight.create(
            {
              data: [row],
              label: annotation.label ?? `Inside range: ${row[mapping.y]}`,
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
      return selectRange(selectRows(data, row), field, annotation.range, inside).flatMap((row) =>
        highlight.create({
          data: [{ row, column }],
          label: annotation.label ?? `Inside range: ${row[field]}`,
          style: annotation.style,
        }),
      );
    }),
};
