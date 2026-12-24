import type { RendererAnnotationOptions } from '../../types/annotation';
import { sameAnchor, type Point } from '../layout';
import type { AnnotationComponent, AnnotationDraw } from '../registry';
import type { G2AnnotationContext } from '../runtime';

type PointGeometryContext = Pick<
  G2AnnotationContext<object>,
  'axisValue' | 'tryAxisValue' | 'axisInvert' | 'getSeriesGeometry' | 'sampleLine'
>;

type ResolvedPoint = { position: Point; label?: string };

export const point: AnnotationComponent<'point', 'g2' | 'g6'> & {
  create: typeof createPoint;
} = {
  create: createPoint,
  g2: () => drawG2,
  g6: () => drawG6,
};

type PointPreset = {
  /** Follow the source mark's position and series color. */
  useSourceGeometry?: boolean;
  /** Reuse native paint when styled separately, or replace the native point with the marker. */
  nativePoint?: 'reuse' | 'replace';
  fillOpacity?: number;
  dimOpacity?: number;
  shape?: string;
  outline?: string;
  layer?: 'symbol';
  halo?: boolean;
  visible?: () => boolean;
  resolve?: (
    context: PointGeometryContext,
    coordinate: Parameters<G2AnnotationContext<object>['position']>[1],
  ) => ResolvedPoint[];
};

const presets = new WeakMap<object, PointPreset>();
type G2Point<T extends object> = Extract<RendererAnnotationOptions<T, 'g2'>, { type: 'point' }>;

/** Internal presets preserve native observations or specialize semantic markers without public options. */
function createPoint<T extends object>(
  options: Omit<G2Point<T>, 'type'>,
  preset?: PointPreset,
): G2Point<T>[] {
  if (Array.isArray(options.data) && !options.data.length) return [];
  const annotation = { ...options, type: 'point' as const };
  if (preset) presets.set(annotation, preset);
  return [annotation];
}

const drawG2: AnnotationDraw<'point', 'g2'> = (annotations, context) => {
  const { defaults } = context;
  const line = context.chartType === 'line';
  return {
    marks: annotations.flatMap((annotation) => {
      const preset = presets.get(annotation);
      const useSourceGeometry = preset?.useSourceGeometry;
      const size = annotation.style?.size ?? defaults.size;
      const stroke = annotation.style?.stroke ?? defaults.stroke;
      const shape = preset?.shape ?? defaults.shape;
      const { colorChannel, outline: defaultOutline } = defaults.getAnnotationPointStyle(shape);
      const fill = annotation.style?.fill;
      const outline = preset?.outline ?? annotation.style?.stroke ?? defaultOutline;
      const halo = preset?.halo ?? !(context.compact && annotation.pulse === false);
      const radius = size * (halo ? defaults.pulse.endScale : 1);
      const data = Array.isArray(annotation.data) ? annotation.data : [annotation.data];
      const positionsOf = (coordinate: Parameters<typeof context.position>[1]) =>
        preset?.visible?.() === false
          ? []
          : data.map((datum) => context.position(datum, coordinate, !!useSourceGeometry));
      const axes = annotation.dropTo ?? [];
      if (!Array.isArray(axes) || axes.some((axis) => axis !== 'x' && axis !== 'y'))
        throw new Error('Invalid annotation: point dropTo needs an array of x or y axes.');
      const guides = [...new Set(axes)].map((axis) =>
        context.createMark(annotation, {
          nativeType: 'line',
          clip: true,
          style: { stroke, lineWidth: defaults.lineWidth.path, lineDash: [4, 4] },
          label: false,
          decorate: (element, points) => element.setAttribute('annotationSegments', [points]),
          geometry: () => (_index, _scale, _value, coordinate) => {
            const transposed = coordinate
              .getOptions()
              .transformations?.some(([type]) => type === 'transpose');
            // The logical Y axis is at the bottom after transpose, otherwise on the left.
            const yAxisX = transposed ? 1 : 0;
            const indices: number[] = [];
            const segments: Point[][] = [];
            positionsOf(coordinate).forEach((position, index) => {
              if (!position?.every(Number.isFinite)) return;
              const [x, y] = position;
              const end: Point = axis === 'x' ? [x, 1] : [yAxisX, y];
              if (sameAnchor(position, end)) return;
              indices.push(index);
              segments.push([coordinate.map(position) as Point, coordinate.map(end) as Point]);
            });
            return [indices, segments];
          },
        }),
      );
      const resolve = preset?.resolve;
      let resolved: ResolvedPoint[] = [];
      const marker = context.createMark(annotation, {
        nativeType: 'point',
        shape,
        layer: preset?.layer,
        point: {
          inheritStroke: annotation.style?.stroke === undefined && preset?.outline === undefined,
          size,
          radius,
          fallbackColor: stroke,
          colorChannel,
          sourceColor: useSourceGeometry ? (index) => context.color(data[index]) : undefined,
          nativePoint: preset?.nativePoint === 'replace' ? new Set(data) : preset?.nativePoint,
          fill,
          outline,
          dimOpacity: preset?.dimOpacity,
          pulse: annotation.pulse,
          halo,
        },
        encode: { size },
        data:
          resolve &&
          ((coordinate) =>
            (resolved = preset.visible?.() === false ? [] : resolve(context, coordinate))),
        labelGap: radius,
        label: {
          annotationPreferSide: true,
          connectorStroke: stroke,
          ...(resolve &&
            annotation.label === undefined && {
              text: ({ label }: ResolvedPoint) => label ?? '',
              background: ({ label }: ResolvedPoint) => label !== undefined,
              visibility: ({ label }: ResolvedPoint) =>
                label === undefined ? 'hidden' : 'visible',
            }),
        },
        style: {
          shape,
          stroke: outline ?? stroke,
          lineWidth: annotation.style?.lineWidth ?? defaults.lineWidth.point,
          fill: fill ?? (line && colorChannel === 'fill' ? stroke : 'transparent'),
          fillOpacity: preset?.fillOpacity ?? (line || context.compact ? 1 : undefined),
        },
        geometry: (native) => (_index, scale, value, coordinate) => {
          const positions = resolve
            ? resolved.map(({ position }) => position)
            : positionsOf(coordinate);
          // Resolved anchors are positions, even when the source view exposes interval ends.
          const channels = { ...value };
          for (const key of ['x1', 'y1', 'dx', 'dy']) delete channels[key];
          return native(
            positions.flatMap((p, i) => (p ? [i] : [])),
            scale,
            {
              ...channels,
              x: positions.map((p) => p?.[0] ?? 0),
              y: positions.map((p) => p?.[1] ?? 0),
            },
            coordinate,
          );
        },
      });
      return [...guides, marker];
    }),
  };
};

const drawG6: AnnotationDraw<'point', 'g6'> = (annotations, context) => {
  const { defaults } = context;
  for (const annotation of annotations) {
    for (const data of Array.isArray(annotation.data) ? annotation.data : [annotation.data]) {
      const anchor = context.position(data);
      if (!anchor) continue;
      const [x, y] = anchor;
      const r = annotation.style?.size ?? defaults.size;
      const halo = r * defaults.pulse.endScale;
      context.boxes.push({ x: x - halo, y: y - halo, width: halo * 2, height: halo * 2 });
      const stroke = annotation.style?.stroke ?? defaults.stroke;
      const covered =
        annotation.style?.fill === undefined &&
        context.centers.some((center) => sameAnchor(center, anchor));
      const paint = {
        lineWidth: annotation.style?.lineWidth ?? defaults.lineWidth.point,
        stroke: covered ? 'transparent' : (annotation.style?.stroke ?? defaults.pointStroke),
        fill: annotation.style?.fill ?? (covered ? 'transparent' : stroke),
      };
      context
        .pulse()
        .add(
          context.root,
          anchor,
          r,
          paint.fill !== 'none' && paint.fill !== 'transparent' ? paint.fill : stroke,
          annotation.pulse,
        );
      const shape = defaults.shape;
      if (shape === 'square' || shape === 'hollowSquare')
        context.add('rect', { ...paint, x: x - r, y: y - r, width: 2 * r, height: 2 * r });
      else if (shape === 'diamond' || shape === 'hollowDiamond')
        context.add('path', {
          ...paint,
          d: [
            ['M', x, y - r * 1.5],
            ['L', x + r, y],
            ['L', x, y + r * 1.5],
            ['L', x - r, y],
            ['Z'],
          ],
        });
      else if (shape === 'triangle' || shape === 'hollowTriangle')
        context.add('path', {
          ...paint,
          d: [['M', x, y - r], ['L', x + r, y + r], ['L', x - r, y + r], ['Z']],
        });
      else if (shape === 'triangleDown')
        context.add('path', {
          ...paint,
          d: [['M', x, y + r], ['L', x + r, y - r], ['L', x - r, y - r], ['Z']],
        });
      else if (['point', 'circle', 'hollow', 'hollowCircle'].includes(shape))
        context.add('circle', { ...paint, cx: x, cy: y, r });
      else throw new Error(`Unsupported annotation point shape: ${shape}.`);
      context.label(annotation, anchor, { gap: halo });
    }
  }
  return {};
};
