import type { AnnotationComponent } from '../registry';
import { axisRange, formatNumber } from '../utils';
import { range } from './range';

export const rangeX: AnnotationComponent<'rangeX'> = {
  g2: (annotations, { mapping, locale }) =>
    annotations.flatMap((annotation) =>
      range.create({
        data: axisRange(mapping.x, annotation.range),
        highlight: annotation.highlight,
        label:
          annotation.label ??
          `X range: ${annotation.range.map((value) => formatNumber(value, annotation.format, locale, mapping.x)).join('–')}`,
        style: annotation.style,
      }),
    ),
};
