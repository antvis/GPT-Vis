import type { AnnotationComponent } from '../registry';
import {
  annotationField,
  axisPosition,
  formatNumber,
  numericRows,
  quantileValue,
  selectRows,
} from '../utils';
import { path } from './path';

// The percentile identifies the statistic, so never round it like a displayed measure.
const percentile = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumSignificantDigits: 17,
});

export const quantile: AnnotationComponent<'quantile'> = {
  g2: (annotations, { mapping, locale }) =>
    annotations.flatMap((annotation) => {
      const field = annotationField(mapping, annotation.axis);
      const values = numericRows(selectRows(mapping.data, annotation.data), field).map(
        ({ value }) => value,
      );
      const value = quantileValue(
        values.sort((a, b) => a - b),
        annotation.p,
      );
      if (!values.length) return [];
      return path.create({
        data: axisPosition(field, value),
        label:
          annotation.label ??
          `P${percentile.format(annotation.p).replace(/%$/, '')}: ${formatNumber(value, annotation.format, locale, field, 'computed')}`,
        style: { lineDash: [4, 4], ...annotation.style },
      });
    }),
};
