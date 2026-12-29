import type { AnnotationComponent } from '../registry';
import { axisPosition, formatNumber } from '../utils';
import { path } from './path';

export const thresholdX: AnnotationComponent<'thresholdX'> = {
  g2: (annotations, { chartType, mapping, locale }) =>
    annotations.flatMap(({ threshold, label, style, format }) => {
      if (chartType === 'histogram' && !Number.isFinite(threshold)) return [];
      return path.create({
        data: axisPosition(mapping.x, threshold),
        label: label ?? `Threshold: ${formatNumber(threshold, format, locale, mapping.x)}`,
        style: { lineDash: [4, 4], ...style },
      });
    }),
};
