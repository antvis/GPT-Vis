import type { AnnotationData } from '../../types/annotation';
import type { Point } from '../layout';
import type { AnnotationComponent } from '../registry';
import type { G2AnnotationContext } from '../runtime';
import { annotationField, axisPosition, finiteValue, formatNumber, selectRows } from '../utils';
import { path } from './path';
import { point } from './point';

export const event: AnnotationComponent<'event'> = {
  g2: (annotations, { chartType, mapping }) =>
    annotations.flatMap((annotation) => {
      const axis = annotation.axis ?? 'x';
      const field = annotationField(mapping, axis);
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
                .flatMap(({ points }) => context.sampleLine(points, coordinate));
              return intersections(
                paths.map((points) => points.map((p) => coordinate.invert(p) as Point)),
                index,
                at,
                tolerance,
              ).map(({ value, overlap }) => ({
                position: index === 0 ? [at, value] : [value, at],
                label: overlap
                  ? undefined
                  : intersectionLabel(context.axisInvert(other, value, tolerance)),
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
  const hits: { value: number; overlap: boolean }[] = [];
  const side = (point: Point) => {
    const distance = point[axis] - at;
    return Math.abs(distance) <= tolerance ? 0 : Math.sign(distance);
  };
  for (const points of paths) {
    for (let i = 0; i < points.length; i++) {
      const point = points[i];
      const current = side(point);
      if (current === 0) {
        let min = point[other];
        let max = min;
        while (i + 1 < points.length && side(points[i + 1]) === 0) {
          const value = points[++i][other];
          min = Math.min(min, value);
          max = Math.max(max, value);
        }
        const overlap = max - min > tolerance;
        hits.push({ value: min, overlap });
        if (overlap) hits.push({ value: max, overlap });
        continue;
      }
      const prev = points[i - 1];
      if (prev && side(prev) === -current) {
        const t = (at - prev[axis]) / (point[axis] - prev[axis]);
        hits.push({ value: prev[other] * (1 - t) + point[other] * t, overlap: false });
      }
    }
  }
  const unique: typeof hits = [];
  for (const hit of hits.sort((a, b) => a.value - b.value)) {
    const previous = unique.at(-1);
    if (previous && hit.value - previous.value <= tolerance) {
      // A coincident isolated hit still has a value of its own.
      previous.overlap &&= hit.overlap;
    } else unique.push(hit);
  }
  return unique;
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
