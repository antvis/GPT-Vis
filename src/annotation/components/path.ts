import type { Annotation, AnnotationData } from '../../types/annotation';
import type { Point } from '../layout';
import type { AnnotationComponent, AnnotationDraw } from '../registry';
import type { G2AnnotationContext } from '../runtime';
import { resolveAnchors } from '../utils';

const anchorCount = { min: 2 };

/** One axis value spans a chart; multiple anchors form an ordered path. */
export const path: AnnotationComponent<'path', 'g2' | 'g6'> & {
  create: typeof createPath;
} = {
  create: createPath,
  g2: () => drawG2,
  g6: () => drawG6,
};

export type PathRegion = {
  fill: string;
  fillOpacity: number;
  visible?: () => boolean;
  positions?: (
    context: Pick<G2AnnotationContext<object>, 'axisValue' | 'sampleLine'>,
    coordinate: Parameters<G2AnnotationContext<object>['position']>[1],
  ) => Point[][];
};

type PathGeometry<T extends object = object> = PathRegion | { segment: () => AnnotationData<T>[] };
const geometries = new WeakMap<object, PathGeometry>();

function createPath<T extends object>(
  options: Omit<Extract<Annotation<T>, { type: 'path' }>, 'type'>,
  geometry?: PathGeometry<T>,
): Extract<Annotation<T>, { type: 'path' }>[] {
  const annotation = { ...options, type: 'path' as const };
  if (geometry) geometries.set(annotation, geometry);
  return [annotation];
}

const drawG2: AnnotationDraw<'path', 'g2'> = (annotations, context) => {
  const { defaults, mapping } = context;
  return {
    marks: annotations.map((annotation) => {
      const geometry = geometries.get(annotation);
      const region = geometry && 'fill' in geometry ? geometry : undefined;
      const segment = geometry && 'segment' in geometry ? geometry.segment : undefined;
      const connected = Array.isArray(annotation.data);
      const axis = !Array.isArray(annotation.data) && annotation.data[mapping.x] !== undefined;
      const style = getStyle(
        annotation.style,
        defaults,
        connected ? defaults.stroke : defaults.labels.path.fill,
      );
      let labelPoints: Point[] = [];
      let resolved: Point[][] = [];
      return context.createMark(annotation, {
        nativeType: connected ? 'line' : axis ? 'lineX' : 'lineY',
        style: {
          ...style,
          ...(region ? { fill: region.fill, fillOpacity: region.fillOpacity, lineWidth: 0 } : {}),
        },
        data: region?.positions
          ? (coordinate) => {
              resolved = region.visible?.() === false ? [] : region.positions!(context, coordinate);
              return resolved.map((positions) => ({ positions }));
            }
          : undefined,
        layer: region ? 'region' : 'reference',
        clip: !!region,
        label: {
          ...(connected ? { selector: 'last' } : {}),
          annotationPath: () => (connected ? labelPoints.slice(-1) : labelPoints),
        },
        decorate: (element, points) => {
          labelPoints = points as Point[];
          if (region) element.setAttribute('annotationIgnoreObstacle', true);
          element.setAttribute(
            'annotationSegments',
            points.slice(1).map((point, i) => [points[i], point]),
          );
        },
        geometry: (native) => (_index, scale, value, coordinate) => {
          if (region?.visible?.() === false) return [[], []];
          if (region?.positions)
            return [
              resolved.map((_, i) => i),
              resolved.map((points) => points.map((position) => coordinate.map(position) as Point)),
            ];
          if (!Array.isArray(annotation.data)) {
            const x = annotation.data[mapping.x];
            const y = annotation.data[mapping.y];
            if (x === undefined && y === undefined) return [[], []];
            const a =
              x === undefined
                ? 0
                : context.tryAxisValue('x', x, true, context.chartType === 'histogram');
            const b = y === undefined ? 0 : context.tryAxisValue('y', y);
            if (a === undefined || b === undefined) return [[], []];
            return native([0], scale, { ...value, x: [a], y: [b] }, coordinate);
          }
          const anchors = resolveAnchors(
            segment ? segment() : annotation.data,
            (datum) => context.position(datum, coordinate),
            anchorCount,
          );
          if (!anchors) return [[], []];
          const points = segment ? clipSegment(anchors) : anchors;
          if (!points) return [[], []];
          return native(
            points.map((_, i) => i),
            scale,
            {
              ...value,
              x: points.map((p) => p[0]),
              y: points.map((p) => p[1]),
            },
            coordinate,
          );
        },
      });
    }),
  };
};

/** Clip in normalized plot coordinates so labels follow the visible endpoint too. */
function clipSegment([a, b]: Point[]): Point[] | undefined {
  let start = 0;
  let end = 1;
  for (const axis of [0, 1] as const) {
    const delta = b[axis] - a[axis];
    if (delta === 0) {
      if (a[axis] < 0 || a[axis] > 1) return;
      continue;
    }
    const lower = -a[axis] / delta;
    const upper = (1 - a[axis]) / delta;
    start = Math.max(start, Math.min(lower, upper));
    end = Math.min(end, Math.max(lower, upper));
  }
  if (start >= end) return;
  return [start, end].map((t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
}

const drawG6: AnnotationDraw<'path', 'g6'> = (annotations, context) => {
  for (const annotation of annotations) {
    if (!Array.isArray(annotation.data))
      throw new Error('Invalid annotation: graph path needs an array of anchors.');
    const points = resolveAnchors(annotation.data, context.position, anchorCount);
    if (!points) continue;
    points.slice(1).forEach((point, index) => context.segments.push([points[index], point]));
    context.add('path', {
      ...getStyle(annotation.style, context.defaults),
      d: points.map(([x, y], i) => [i ? 'L' : 'M', x, y]),
    });
    context.label({ ...annotation, data: annotation.data }, points[points.length - 1]);
  }
  return {};
};

type Path = Extract<Annotation, { type: 'path' }>;

function getStyle(
  style: Path['style'],
  defaults: { stroke: string; lineWidth: { path: number } },
  stroke = defaults.stroke,
) {
  return {
    stroke: style?.stroke ?? stroke,
    lineWidth: style?.lineWidth ?? defaults.lineWidth.path,
    lineDash: style?.lineDash,
    fill: 'none',
  };
}
