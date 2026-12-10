import type { Annotation } from '../../types/annotation';
import type { Point } from '../layout';
import type { AnnotationComponent, AnnotationDraw } from '../registry';
import type { G2AnnotationContext } from '../runtime';

/** Axis bounds, including the full band at either end; omitted axes span the plot. */
export const range: AnnotationComponent<'range', 'g2'> & {
  create: typeof createRange;
  createScaled: typeof createScaledRange;
  createBand: typeof createBand;
} = {
  create: createRange,
  createScaled: createScaledRange,
  createBand,
  g2: () => drawG2,
};

type Bounds = (context: Pick<G2AnnotationContext<object>, 'axisValue'>) => [Point, Point];
const positions = new WeakMap<object, Bounds>();
const yExtents = new WeakMap<object, [number, number]>();
export type BandSegment<T extends object = object> = {
  anchor: T;
  points: [x: string | number, lower: number, upper: number][];
};
const bands = new WeakMap<object, BandSegment[]>();

function createRange<T extends object>(
  options: Omit<Extract<Annotation<T>, { type: 'range' }>, 'type'>,
  bounds?: Bounds,
): Extract<Annotation<T>, { type: 'range' }>[] {
  const annotation = { ...options, type: 'range' as const };
  if (bounds) positions.set(annotation, bounds);
  return [annotation];
}

function createScaledRange<T extends object>(
  options: Omit<Extract<Annotation<T>, { type: 'range' }>, 'type'>,
  bounds: [number, number],
): Extract<Annotation<T>, { type: 'range' }>[] {
  const [annotation] = createRange<T>(options);
  yExtents.set(annotation, bounds);
  return [annotation];
}

function createBand<T extends object>(
  style: Extract<Annotation<T>, { type: 'range' }>['style'],
  bounds: [number, number],
  segments: BandSegment<T>[],
): Extract<Annotation<T>, { type: 'range' }>[] {
  const [annotation] = createScaledRange<T>({ data: {}, style }, bounds);
  bands.set(annotation, segments);
  return [annotation];
}

const drawG2: AnnotationDraw<'range', 'g2'> = (annotations, context) => {
  const { mapping, defaults } = context;
  return {
    scaleExtents: annotations.flatMap((annotation) => {
      const bounds = yExtents.get(annotation);
      return bounds ? [{ axis: 'y', bounds }] : [];
    }),
    marks: annotations.map((annotation) => {
      const band = bands.get(annotation);
      const x = annotation.data[mapping.x];
      const y = annotation.data[mapping.y];
      let samples: { x: number; lower: number; upper: number; segment: number }[] = [];
      return context.createMark(annotation, {
        nativeType: band ? 'area' : x && y ? 'range' : x !== undefined ? 'rangeX' : 'rangeY',
        encode: band ? { y1: () => 0 } : undefined,
        data: band
          ? () => {
              samples = band.flatMap(({ anchor, points }, segment) =>
                context.isVisible(anchor)
                  ? points.map(([x, lower, upper]) => ({
                      x: context.axisValue('x', x),
                      lower: context.axisValue('y', lower),
                      upper: context.axisValue('y', upper),
                      segment,
                    }))
                  : [],
              );
              return samples;
            }
          : undefined,
        clip: true,
        decorate: (element) => element.setAttribute('annotationIgnoreObstacle', true),
        style: {
          stroke: annotation.style?.stroke ?? 'none',
          lineWidth: annotation.style?.lineWidth ?? defaults.lineWidth.range,
          lineDash: annotation.style?.lineDash,
          fill: annotation.style?.fill ?? annotation.style?.stroke ?? defaults.stroke,
          fillOpacity: annotation.style?.fillOpacity ?? defaults.fillOpacity,
        },
        geometry: (native) => (index, scale, value, coordinate) => {
          if (band)
            return native(
              index,
              scale,
              {
                ...value,
                x: samples.map((sample) => sample.x),
                y: samples.map((sample) => sample.upper),
                y1: samples.map((sample) => sample.lower),
                series: samples.map((sample) => sample.segment),
              },
              coordinate,
            );
          const position = positions.get(annotation);
          if (position) {
            const [from, to] = position(context);
            return native(
              [0],
              scale,
              { ...value, x: [from[0]], x1: [to[0]], y: [from[1]], y1: [to[1]] },
              coordinate,
            );
          }
          if (!context.onlyAxisFields(annotation.data))
            throw new Error('Invalid annotation: range only accepts axis fields.');
          const bounds = (values: unknown[] | undefined, axis: 'x' | 'y') => {
            if (!values) return [0, 1];
            const a = context.tryAxisValue(axis, values[0], false);
            const b = context.tryAxisValue(axis, values[1], false);
            if (a === undefined || b === undefined) return undefined;
            const end = context.bandWidth(axis, values[a < b ? 1 : 0]);
            return [Math.min(a, b), Math.max(a, b) + end];
          };
          const xBounds = bounds(x, 'x');
          const yBounds = bounds(y, 'y');
          if (!xBounds || !yBounds) return [[], []];
          const [x0, x1] = xBounds;
          const [y0, y1] = yBounds;
          return native([0], scale, { ...value, x: [x0], x1: [x1], y: [y0], y1: [y1] }, coordinate);
        },
      });
    }),
  };
};
