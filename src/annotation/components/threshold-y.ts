import type { AnnotationComponent } from '../registry';
import { axisPosition, axisRange, finiteValue, formatNumber } from '../utils';
import { path } from './path';

export const thresholdY: AnnotationComponent<'thresholdY'> = {
  g2: (annotations, { defaults, mapping, locale }) =>
    annotations.flatMap((annotation) => {
      const { span, threshold } = annotation;
      const y = axisPosition(mapping.y, finiteValue(threshold, 'threshold'));
      if (span !== undefined) axisRange(mapping.x, span);
      return path.create({
        data: span === undefined ? y : span.map((x) => ({ [mapping.x]: x, ...y })),
        label:
          annotation.label ?? `Threshold: ${formatNumber(threshold, annotation.format, locale)}`,
        style: {
          lineDash: [4, 4],
          ...annotation.style,
          stroke: annotation.style?.stroke ?? defaults.labels.path.fill,
        },
      });
    }),
};
