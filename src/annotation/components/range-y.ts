import type { AnnotationComponent } from '../registry';
import { axisRange, formatNumber } from '../utils';
import { range } from './range';

export const rangeY: AnnotationComponent<'rangeY'> = {
  g2: (annotations, { mapping, locale }) =>
    annotations.flatMap((annotation) =>
      range.create({
        data: axisRange(mapping.y, annotation.range),
        highlight: annotation.highlight,
        label:
          annotation.label ??
          `Y range: ${annotation.range.map((value) => formatNumber(value, annotation.format, locale)).join('–')}`,
        style: annotation.style,
      }),
    ),
};
