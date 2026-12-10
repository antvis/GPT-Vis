import type { AnnotationComponent } from '../registry';
import { axisPosition, axisRange, finiteValue } from '../utils';
import { path } from './path';

export const thresholdY: AnnotationComponent<'thresholdY'> = {
  g2: (annotations, { mapping }) =>
    annotations.flatMap((annotation) => {
      finiteValue(annotation.threshold, 'threshold');
      const y = axisPosition(mapping.y, annotation.threshold);
      const range = annotation.rangeX;
      if (range !== undefined) axisRange(mapping.x, range);
      return path.create({
        data: range ? range.map((x) => ({ ...axisPosition(mapping.x, x), ...y })) : y,
        label: annotation.label ?? `Threshold: ${annotation.threshold}`,
        style: { lineDash: [4, 4], ...annotation.style },
      });
    }),
};
