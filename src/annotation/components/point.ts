import { isHollowPointShape } from '../../theme/g2';
import type { Annotation } from '../../types/annotation';
import type { Point } from '../layout';
import type { AnnotationComponent, AnnotationDraw } from '../registry';
import type { G2AnnotationContext, MarkElement } from '../runtime';
import { createPointPulse } from '../utils';

type PointContext = Pick<
  G2AnnotationContext<object>,
  'library' | 'axisValue' | 'tryAxisValue' | 'axisInvert' | 'getScene' | 'getSeriesGeometry'
>;

type ResolvedPoint = { position: Point; label?: string };

export const linePointLayers = { halo: 2, core: 3, label: 4 } as const;

/** Mark geometry and point halos belong to the same capability on both rendering stacks. */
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
  fillOpacity?: number;
  dimOpacity?: number;
  shape?: string;
  outline?: string;
  zIndex?: number;
  halo?: boolean;
  visible?: () => boolean;
  resolve?: (
    context: PointContext,
    coordinate: Parameters<G2AnnotationContext<object>['position']>[1],
  ) => ResolvedPoint[];
};

const presets = new WeakMap<object, PointPreset>();
const lineFocus = new WeakMap<object, ReturnType<typeof bindLineFocus>>();

/** Internal presets preserve native observations or specialize semantic markers without public options. */
function createPoint<T extends object>(
  options: Omit<Extract<Annotation<T>, { type: 'point' }>, 'type'>,
  preset?: PointPreset,
): Extract<Annotation<T>, { type: 'point' }>[] {
  if (Array.isArray(options.data) && !options.data.length) return [];
  const annotation = { ...options, type: 'point' as const };
  if (preset) presets.set(annotation, preset);
  return [annotation];
}

const drawG2: AnnotationDraw<'point', 'g2'> = (annotations, context) => {
  const { defaults } = context;
  const line = context.chartType === 'line';
  // Consecutive configs can share a draw call, but every line point shares the same focus state.
  const existing = lineFocus.get(context);
  const owner = existing?.owner ?? Symbol('point');
  const focus = line ? (existing ?? bindLineFocus(context, owner)) : undefined;
  if (focus && !existing) lineFocus.set(context, focus);
  const effects = existing ? {} : bindPointEffects(context, owner, line);
  return {
    ...effects,
    marks: annotations.flatMap((annotation) => {
      const preset = presets.get(annotation);
      const useSourceGeometry = preset?.useSourceGeometry;
      const size = annotation.style?.size ?? defaults.size;
      const stroke = annotation.style?.stroke ?? defaults.stroke;
      const shape = preset?.shape ?? defaults.shape;
      const hollow = line && isHollowPointShape(shape);
      const fill = annotation.style?.fill;
      const outline =
        preset?.outline ??
        annotation.style?.stroke ??
        (hollow ? defaults.pointStrokeOverride : undefined);
      const radius = size * (preset?.halo === false ? 1 : defaults.pulse.endScale);
      const data = Array.isArray(annotation.data) ? annotation.data : [annotation.data];
      const positionsOf = (coordinate: Parameters<typeof context.position>[1]) =>
        data.map((datum) => context.position(datum, coordinate, !!useSourceGeometry));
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
            const indices: number[] = [];
            const segments: Point[][] = [];
            positionsOf(coordinate).forEach((position, index) => {
              if (!position?.every(Number.isFinite)) return;
              const [x, y] = position;
              if (axis === 'x' ? y === 1 : x === 0) return;
              indices.push(index);
              const end: Point = axis === 'x' ? [x, 1] : [0, y];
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
        zIndex: line ? linePointLayers.core : preset?.zIndex,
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
          stroke: outline ?? (hollow ? stroke : defaults.pointStroke),
          lineWidth: annotation.style?.lineWidth ?? defaults.lineWidth.point,
          fill: fill ?? (line && !hollow ? stroke : 'transparent'),
          fillOpacity: preset?.fillOpacity ?? (line ? 1 : undefined),
        },
        decorate: (element, points) => {
          const anchor = pointCenter(points);
          element.setAttribute('annotationBounds', {
            x: anchor[0] - radius,
            y: anchor[1] - radius,
            width: radius * 2,
            height: radius * 2,
          });
          element.setAttribute('annotationPoint', {
            owner,
            anchor,
            size,
            color: useSourceGeometry
              ? (fill ?? context.color(data[0]))
              : (solidColor(fill) ?? stroke),
            fill,
            outline,
            hollow,
            pulse: annotation.pulse,
            halo: preset?.halo !== false,
          });
        },
        geometry: (native) => (_index, scale, value, coordinate) => {
          const positions = resolve
            ? resolved.map(({ position }) => position)
            : preset?.visible?.() === false
              ? []
              : positionsOf(coordinate);
          focus?.setPositions(annotation, positions, coordinate, {
            dim: preset?.dimOpacity,
            replaceSource: hollow,
          });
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

/** G2 resolves every mark's geometry before painting, including after a legend filter. */
function bindLineFocus<T extends object>(context: G2AnnotationContext<T>, owner: symbol) {
  const active = new Map<object, { anchors: Point[]; dim: number; replaceSource: boolean }>();
  const { dimOpacity } = context.defaults.highlight;
  const { x, y } = context.mapping;
  let coordinate: Parameters<G2AnnotationContext<T>['position']>[1];
  for (const mark of context.sourceMarks) {
    if (mark.type !== 'point') continue;
    const opacity = mark.style?.opacity;
    mark.style = {
      ...mark.style,
      opacity: (...args: [T, ...unknown[]]) => {
        const base = typeof opacity === 'function' ? opacity(...args) : opacity;
        if (!active.size) return base ?? 1;
        const row = args[0];
        const anchor = coordinate.map([
          context.axisValue('x', row[x]),
          context.axisValue('y', row[y]),
        ]) as Point;
        let dim = 1;
        let selected = false;
        for (const focus of active.values()) {
          if (focus.anchors.some((point) => sameAnchor(point, anchor, lineMatchTolerance))) {
            if (focus.replaceSource) return 0;
            selected = true;
          }
          dim = Math.min(dim, focus.dim);
        }
        return selected ? (base ?? 1) : Number(base ?? 1) * dim;
      },
    };
  }
  return {
    owner,
    setPositions(
      annotation: object,
      positions: (Point | undefined)[],
      current: typeof coordinate,
      { dim = dimOpacity, replaceSource }: { dim?: number; replaceSource: boolean },
    ) {
      coordinate = current;
      const anchors = positions.flatMap((p) =>
        p?.every((v) => v >= -1e-6 && v <= 1 + 1e-6) ? [current.map(p) as Point] : [],
      );
      if (anchors.length) active.set(annotation, { anchors, dim, replaceSource });
      else active.delete(annotation);
    },
  };
}

type PointPaint = {
  owner: symbol;
  anchor: Point;
  size: number;
  color: string;
  fill?: string;
  outline?: string;
  hollow: boolean;
  pulse?: boolean;
  halo: boolean;
};

type NativePoint = { anchor: Point; element: MarkElement };

function matchLinePointColor<T extends object>(
  context: G2AnnotationContext<T>,
  target: MarkElement,
  anchor: Point,
  native: NativePoint[],
  series: ReturnType<G2AnnotationContext<T>['getSeriesGeometry']>,
  hollow: boolean,
) {
  const selector = target.__data__.data as Partial<T> | undefined;
  const scoped =
    selector && context.mapping.series && Object.hasOwn(selector, context.mapping.series);
  const hits = native.filter((point) => sameAnchor(point.anchor, anchor, lineMatchTolerance));
  const match =
    hits.findLast(({ element }) => {
      const row = element.__data__.data as Record<string, unknown> | undefined;
      return selector && Object.entries(selector).every(([key, value]) => row?.[key] === value);
    }) ?? (scoped ? undefined : hits.at(-1));
  if (match) {
    const { element } = match;
    const color = hollow
      ? solidColor(element.getAttribute('stroke'))
      : (solidColor(element.getAttribute('fill')) ?? solidColor(element.getAttribute('stroke')));
    if (color) return color;
  }
  // Larger charts omit native point marks; keep the input series color at an observed anchor.
  if (scoped) return context.color(selector);
  return series.findLast(({ points }) =>
    points.some((point) => sameAnchor(point, anchor, lineMatchTolerance)),
  )?.color;
}

function resolvePointPaint<T extends object>(
  context: G2AnnotationContext<T>,
  element: MarkElement,
  paint: PointPaint,
  native: NativePoint[],
  series: ReturnType<G2AnnotationContext<T>['getSeriesGeometry']>,
) {
  const { anchor, color, fill, outline, hollow } = paint;
  const { pointStroke } = context.defaults;
  if (context.chartType !== 'line') {
    const covered = fill === undefined && native.some((point) => sameAnchor(point.anchor, anchor));
    return {
      fill: fill ?? (covered ? 'transparent' : color),
      stroke: covered ? 'transparent' : (outline ?? pointStroke),
    };
  }
  const sourceColor = () =>
    matchLinePointColor(context, element, anchor, native, series, hollow) ?? color;
  if (hollow) {
    return { fill: fill ?? 'transparent', stroke: outline ?? sourceColor() };
  }
  return { fill: fill ?? sourceColor(), stroke: outline ?? pointStroke };
}

function bindPointEffects<T extends object>(
  context: G2AnnotationContext<T>,
  owner: symbol,
  line: boolean,
): Pick<ReturnType<AnnotationDraw<'point', 'g2'>>, 'update' | 'cleanup'> {
  let disposed = false;
  let pulse: ReturnType<typeof createPointPulse> | undefined;
  let haloLayer: NonNullable<MarkElement['parentNode']> | undefined;
  const update = () => {
    if (disposed) return;
    const scene = context.getScene();
    // Native exit elements remain mounted until their transition cleanup finishes.
    const elements = (scene.querySelectorAll('.element') as MarkElement[]).filter(
      (element) => !element.__removed__,
    );
    const points = elements.flatMap((element) => {
      // G2 copies attributes onto retained shapes, so use the shared owner instead of node identity.
      const paint = element.getAttribute('annotationPoint') as PointPaint | undefined;
      return paint?.owner === owner ? [{ element, paint }] : [];
    });
    pulse?.clear();
    if (!points.length) return;
    const native = elements.flatMap((element) => {
      if (element.markType !== 'point' || !element.isVisible()) return [];
      const { halfExtents } = element.getLocalBounds();
      if (!halfExtents[0] && !halfExtents[1]) return [];
      return [{ anchor: pointCenter(element.__data__.points), element }];
    });
    const series = line ? context.getSeriesGeometry() : [];
    const plot = line ? points[0].element.parentNode?.parentNode : undefined;
    plot?.querySelector('.label-layer')?.setAttribute('zIndex', linePointLayers.label);
    for (const { element, paint } of points) {
      const { anchor, size, color, pulse: animated, halo } = paint;
      const { fill, stroke } = resolvePointPaint(context, element, paint, native, series);
      element.setAttribute('fill', fill);
      element.setAttribute('stroke', stroke);
      if (!halo) continue;
      if (plot && haloLayer?.parentNode !== plot) {
        haloLayer?.destroy();
        haloLayer = scene.createElement('g', {
          style: { pointerEvents: 'none', zIndex: linePointLayers.halo },
        });
        plot.appendChild(haloLayer);
      }
      pulse ??= createPointPulse(scene, context.defaults.pulse, update);
      pulse.add(haloLayer ?? element.parentNode!, anchor, size, color, animated);
    }
  };
  return {
    update,
    cleanup() {
      disposed = true;
      pulse?.destroy();
      haloLayer?.destroy();
    },
  };
}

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

// Native curved paths round screen coordinates to thousandths of a pixel.
const lineMatchTolerance = 0.002;

function sameAnchor([x, y]: Point, [px, py]: Point, tolerance = 1e-6) {
  return Math.hypot(px - x, py - y) < tolerance;
}

function pointCenter(points: number[][]): Point {
  const a = points[0],
    b = points.at(-1)!;
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
}

function solidColor(paint: unknown) {
  return typeof paint === 'string' && paint !== 'none' && paint !== 'transparent'
    ? paint
    : undefined;
}
