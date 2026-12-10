import type { AnnotationData } from '../../types/annotation';
import type { Point } from '../layout';
import type { AnnotationComponent } from '../registry';
import type { G2AnnotationContext } from '../runtime';
import { annotationField, axisPosition, finiteValue, formatNumber, selectRows } from '../utils';
import { linePaths } from './line-path';
import { path } from './path';
import { point } from './point';

export const event: AnnotationComponent<'event'> = {
  g2: (annotations, { chartType, mapping, sourceMarks }) =>
    annotations.flatMap((annotation) => {
      const axis = annotation.axis ?? 'x';
      const field = annotationField(mapping, axis);
      const line = sourceMarks?.find((mark) => mark.type === 'line');
      const targets = Array.isArray(annotation.data) ? annotation.data : [annotation.data];
      if (!targets.length) throw new Error('Invalid annotation: event needs target data.');
      const seen = new Set<unknown>();
      return targets.flatMap((selector) => {
        const axisOnly =
          selector?.[field] !== undefined && Object.keys(selector).every((key) => key === field);
        const anchor = axisOnly ? selector : resolveAnchor(selector, mapping);
        if (!anchor) return [];
        const value = anchor[field];
        const data = axisPosition(field, value);
        const reference = path.create({
          data,
          label: annotation.label ?? `Event: ${value}`,
          style: { lineDash: [4, 4], ...annotation.style },
        });
        if (!axisOnly || (chartType !== 'line' && chartType !== 'area')) return reference;
        if (seen.has(value)) return [];
        seen.add(value);
        const index = axis === 'x' ? 0 : 1;
        const other = axis === 'x' ? 'y' : 'x';
        const markers = point.create(
          {
            data,
            label: annotation.label === '' ? '' : undefined,
            style: {
              labelFill: annotation.style?.labelFill,
              labelFontSize: annotation.style?.labelFontSize,
            },
          },
          {
            resolve: (context, coordinate) => {
              const tolerance = 0.002 / Math.max(1, Math.min(...coordinate.getSize()));
              const at = context.tryAxisValue(axis, value);
              if (at === undefined) return [];
              const paths = context
                .getSeriesGeometry()
                .flatMap(({ points }) => linePaths(points, context, coordinate, line?.style));
              return intersections(
                paths.map((points) => points.map((p) => coordinate.invert(p) as Point)),
                index,
                at,
                tolerance,
              ).map((position) => ({
                position,
                label: intersectionLabel(context.axisInvert(other, position[1 - index], tolerance)),
              }));
            },
          },
        );
        return [...reference, ...markers];
      });
    }),
};

function intersectionLabel(value: unknown) {
  if (typeof value === 'number' && Number.isFinite(value)) return formatNumber(value);
  if (typeof value === 'string' && value.length) return value;
  if (value instanceof Date && Number.isFinite(value.getTime())) return String(value);
  return undefined;
}

/** Mark finite intersections, or just the endpoints of a run that lies on the reference. */
function intersections(paths: Point[][], axis: 0 | 1, at: number, tolerance: number) {
  const other = 1 - axis;
  const values: number[] = [];
  for (const points of paths) {
    const side = (point: Point) => {
      const distance = point[axis] - at;
      return Math.abs(distance) <= tolerance ? 0 : Math.sign(distance);
    };
    for (const [i, point] of points.entries()) {
      const prev = points[i - 1];
      const next = points[i + 1];
      const current = side(point);
      if (current === 0) {
        if (!prev || side(prev) !== 0 || !next || side(next) !== 0) values.push(point[other]);
      } else if (prev && side(prev) === -current) {
        const t = (at - prev[axis]) / (point[axis] - prev[axis]);
        values.push(prev[other] * (1 - t) + point[other] * t);
      }
    }
  }
  values.sort((a, b) => a - b);
  let previous = -Infinity;
  return values.flatMap((value): Point[] => {
    if (Math.abs(value - previous) <= tolerance) return [];
    previous = value;
    return [axis === 0 ? [at, value] : [value, at]];
  });
}

function resolveAnchor<T extends object>(
  selector: AnnotationData<T>,
  mapping: G2AnnotationContext<T>['mapping'],
): AnnotationData<T> | undefined {
  if (!selector || typeof selector !== 'object' || Array.isArray(selector))
    throw new Error('Invalid annotation: anchor needs an original-field selector or coordinates.');
  if (
    selector[mapping.x] !== undefined &&
    selector[mapping.y] !== undefined &&
    Object.keys(selector).every((key) => key === mapping.x || key === mapping.y)
  ) {
    axisPosition(mapping.x, selector[mapping.x]);
    finiteValue(selector[mapping.y], mapping.y);
    return selector;
  }
  const rows = selectRows(mapping.data, selector, { allowUnmatched: true });
  return rows.length === 1 ? rows[0] : undefined;
}
