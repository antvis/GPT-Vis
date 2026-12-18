import type { NumericBounds } from '../../types/annotation';
import type { AnnotationComponent } from '../registry';
import { formatNumber, selectRange, selectRows } from '../utils';
import { highlight } from './highlight';
import { range } from './range';

const outside = (value: number, [lower, upper]: NumericBounds) => value < lower || value > upper;

export const rangeOutside: AnnotationComponent<'rangeOutside'> = {
  g2: (annotations, context) =>
    annotations.flatMap((annotation) => {
      const { mapping } = context;
      const rows = selectRows(mapping, annotation.data);
      const field = mapping.value ?? mapping.y;
      const { reference, getBounds } = range.createReference(annotation, context, rows);
      return [
        ...reference,
        ...selectRange(rows, field, getBounds, outside).flatMap((row) =>
          highlight.create({
            scope: 'observation',
            data: [row],
            label:
              annotation.label ??
              `Outside range: ${formatNumber(row[field], annotation.format, context.locale)}`,
            style: annotation.style,
          }),
        ),
      ];
    }),
  table: (annotations, { data, locale }) =>
    annotations.flatMap((annotation) => {
      const { field, row, column } = annotation.data;
      const rows = selectRows(data, row);
      const bounds = range.validateNumericBounds(annotation.range);
      return selectRange(rows, field, () => bounds, outside).flatMap((row) =>
        highlight.create({
          scope: 'element',
          data: [{ row, column }],
          label:
            annotation.label ??
            `Outside range: ${formatNumber(row[field], annotation.format, locale)}`,
          style: annotation.style,
        }),
      );
    }),
};
