import type { Annotation } from '../../types/annotation';
import type { Point } from '../layout';
import type { AnnotationComponent, AnnotationDraw, RendererAnnotation } from '../registry';
import type { G2AnnotationContext } from '../runtime';
import { axisPosition, axisRange, formatNumber, selectRows } from '../utils';
import { path } from './path';

/** Axis bounds, including the full band at either end; omitted axes span the plot. */
export const range: AnnotationComponent<'range', 'g2'> & {
  create: typeof createRange;
  createReference: typeof createReference;
  validateNumericBounds: typeof validateNumericBounds;
} = {
  create: createRange,
  createReference,
  validateNumericBounds,
  g2: () => drawG2,
};

type Bounds = (context: Pick<G2AnnotationContext<object>, 'axisValue'>) => [Point, Point];
const positions = new WeakMap<object, Bounds>();
const yExtents = new WeakMap<object, [number, number]>();
type BandSegment<T extends object = object> = {
  anchor: T;
  points: [x: string | number, lower: number, upper: number][];
};
const bands = new WeakMap<object, BandSegment[]>();

type RangeAnnotation<T extends object> = Extract<Annotation<T>, { type: 'range' }>;
type FixedRange<T extends object> = Extract<RangeAnnotation<T>, { range?: never }>;
type Band<T extends object> = Exclude<RangeAnnotation<T>, FixedRange<T>>;
type RangeAnalysis<T extends object> = Extract<
  RendererAnnotation<T, 'g2'>,
  { type: 'rangeInside' | 'rangeOutside' }
>;

function isOrderedNumericRange(bounds: unknown): bounds is [number, number] {
  return (
    Array.isArray(bounds) &&
    bounds.length === 2 &&
    Number.isFinite(bounds[0]) &&
    Number.isFinite(bounds[1]) &&
    bounds[0] <= bounds[1]
  );
}

function validateNumericBounds(bounds: unknown) {
  if (!isOrderedNumericRange(bounds))
    throw new Error('Invalid annotation: range needs two finite, ordered bounds.');
  return bounds;
}

function isBandRange(value: unknown): value is Band<object>['range'] {
  return Array.isArray(value) && (value.length === 0 || Array.isArray(value[0]));
}

/** Reference geometry for analysis; callers decide which observations to emphasize. */
function createReference<T extends object>(
  options: RangeAnalysis<T>,
  { mapping, chartType }: Pick<G2AnnotationContext<T>, 'mapping' | 'chartType'>,
  rows: T[],
): {
  reference: RendererAnnotation<T, 'g2'>[];
  getBounds: (row: T) => [number, number] | undefined;
} {
  const { type, label, style, range: referenceRange } = options;
  const fill = style?.fill ?? style?.stroke;
  if (isBandRange(referenceRange)) {
    if (chartType !== 'line')
      throw new Error(`Invalid annotation: ${type} dynamic bounds require a line chart.`);
    const band = createBand(mapping, rows, {
      range: referenceRange,
      style: { fill, fillOpacity: style?.fillOpacity },
    });
    return { reference: band.reference, getBounds: (row) => band.pairs.get(row) };
  }
  const bounds = validateNumericBounds(referenceRange);
  const getBounds = () => bounds;
  const data = axisRange<T>(mapping.y, bounds);
  const reference = { data, style: { fill } };
  if (chartType !== 'line') return { reference: createRange(reference), getBounds };
  return {
    reference: [
      ...createScaledRange(reference, bounds),
      ...bounds.flatMap((value, i) =>
        path.create({
          data: axisPosition<T>(mapping.y, value),
          label: label === '' ? '' : `${i === 0 ? 'Lower' : 'Upper'} bound: ${formatNumber(value)}`,
          style: { lineDash: [4, 4], ...style },
        }),
      ),
    ],
    getBounds,
  };
}

function createRange<T extends object>(
  options: Omit<FixedRange<T>, 'type'>,
  bounds?: Bounds,
): FixedRange<T>[] {
  const annotation = { ...options, type: 'range' as const };
  if (bounds) positions.set(annotation, bounds);
  return [annotation];
}

function createScaledRange<T extends object>(
  options: Omit<FixedRange<T>, 'type'>,
  bounds: [number, number],
): FixedRange<T>[] {
  const [annotation] = createRange<T>(options);
  yExtents.set(annotation, bounds);
  return [annotation];
}

function isBandX(value: unknown): value is string | number {
  return typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value));
}

function createBand<T extends object>(
  mapping: G2AnnotationContext<T>['mapping'],
  rows: T[],
  { range: samples, label, style }: Omit<Band<T>, 'type' | 'data'>,
): { reference: FixedRange<T>[]; pairs: Map<T, [number, number]> } {
  if (!Array.isArray(samples))
    throw new Error('Invalid annotation: dynamic range needs an array of samples.');
  const byX = new Map<string | number, [number, number]>();
  for (const sample of samples) {
    if (!Array.isArray(sample) || sample.length !== 3 || !isBandX(sample[0]))
      throw new Error('Invalid annotation: each range sample needs [x, lower, upper].');
    const [x, lower, upper] = sample;
    if (byX.has(x)) throw new Error('Invalid annotation: duplicate range bounds for the same X.');
    byX.set(x, [lower, upper]);
  }

  const pairs = new Map<T, [number, number]>();
  const candidates = new Set(rows);
  const runs = new Map<unknown, BandSegment<T>>();
  const segments: BandSegment<T>[] = [];
  for (const row of mapping.data) {
    const group = mapping.series && row[mapping.series];
    const x = row[mapping.x];
    const pair = isBandX(x) ? byX.get(x) : undefined;
    if (!candidates.has(row) || !isBandX(x) || !isOrderedNumericRange(pair)) {
      // A missing or invalid pair breaks only its own series; never bridge the gap.
      runs.delete(group);
      continue;
    }
    const [lower, upper] = pair;
    pairs.set(row, pair);
    let run = runs.get(group);
    if (!run) {
      run = { anchor: row, points: [] };
      runs.set(group, run);
      segments.push(run);
    }
    run.points.push([x, lower, upper]);
  }

  // Isolated pairs can classify an observation, but only drawable runs contribute to the axis.
  const drawable = segments.filter(({ points }) => points.some(([x]) => x !== points[0][0]));
  if (!drawable.length) return { reference: [], pairs };
  let min = Infinity;
  let max = -Infinity;
  for (const { points } of drawable) {
    for (const [, lower, upper] of points) {
      min = Math.min(min, lower);
      max = Math.max(max, upper);
    }
  }
  const [annotation] = createScaledRange<T>({ data: {}, label, style }, [min, max]);
  bands.set(annotation, drawable);
  return { reference: [annotation], pairs };
}

function hasBand<T extends object>(annotation: RangeAnnotation<T>): annotation is Band<T> {
  return annotation.range !== undefined;
}

const drawG2: AnnotationDraw<'range', 'g2'> = (input, context) => {
  const { mapping, defaults, chartType } = context;
  const annotations = input.flatMap((annotation) => {
    if (!hasBand(annotation)) return [annotation];
    if (chartType !== 'line')
      throw new Error('Invalid annotation: range dynamic bounds require a line chart.');
    const rows = selectRows(mapping.data, annotation.data);
    return createBand(mapping, rows, annotation).reference;
  });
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
        // The selector runs per segment, but sample indices span all visible segments.
        label: band
          ? { selector: (labels: { index: number }[]) => labels.filter(({ index }) => index === 0) }
          : undefined,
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
