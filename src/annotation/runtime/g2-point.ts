import { sameAnchor, type Point } from '../layout';
import { createPointPulse } from '../utils';
import type { G2AnnotationContext, MarkElement } from './g2';

export type G2PointEffect = {
  size: number;
  radius: number;
  color: string;
  sourceColor?: () => string;
  colorChannel: 'fill' | 'stroke';
  fill?: string;
  outline?: string;
  dimOpacity?: number;
  pulse?: boolean;
  halo: boolean;
};

type RenderedPoint = Omit<G2PointEffect, 'sourceColor'> & { anchor: Point; owner: symbol };
type NativePoint = { anchor: Point; element: MarkElement };
type Coordinate = Parameters<G2AnnotationContext<object>['position']>[1];
type PointElement = Pick<MarkElement, 'setAttribute'>;

interface PointEffects {
  bindSourcePoints(): void;
  trackGeometry(effect: G2PointEffect, points: number[][][], coordinate: Coordinate): void;
  decorate(element: PointElement, points: number[][], effect: G2PointEffect): void;
  update(): void;
  destroy(): void;
}

// Native curved paths round screen coordinates to thousandths of a pixel.
const lineMatchTolerance = 0.002;
const matchesLinePoint = (a: Point, b: Point) => sameAnchor(a, b, lineMatchTolerance);

export function createPointEffects<T extends object>(
  context: G2AnnotationContext<T>,
  haloLayerOrder?: number,
): PointEffects {
  const line = context.chartType === 'line';
  const owner = Symbol('point');
  const focused = new Map<G2PointEffect, { anchors: Point[]; dim: number }>();
  let coordinate: Coordinate;
  let pulse: ReturnType<typeof createPointPulse> | undefined;
  let haloLayer: NonNullable<MarkElement['parentNode']> | undefined;
  let disposed = false;

  function bindSourcePoints() {
    if (!line) return;
    const { x, y } = context.mapping;
    for (const mark of context.sourceMarks) {
      if (mark.type !== 'point') continue;
      const opacity = mark.style?.opacity;
      mark.style = {
        ...mark.style,
        opacity: (...args: [T, ...unknown[]]) => {
          const base = (typeof opacity === 'function' ? opacity(...args) : opacity) ?? 1;
          if (!focused.size) return base;
          const row = args[0];
          const px = context.tryAxisValue('x', row[x]);
          const py = context.tryAxisValue('y', row[y]);
          if (px === undefined || py === undefined) return base;
          const anchor = coordinate.map([px, py]) as Point;
          let dim = 1;
          let selected = false;
          for (const [effect, focus] of focused) {
            if (focus.anchors.some((point) => matchesLinePoint(point, anchor))) {
              if (effect.colorChannel === 'stroke') return 0;
              selected = true;
            }
            dim = Math.min(dim, focus.dim);
          }
          return selected ? base : Number(base) * dim;
        },
      };
    }
  }

  function trackGeometry(effect: G2PointEffect, points: number[][][], current: Coordinate) {
    if (!line) return;
    coordinate = current;
    const anchors = points
      .map(pointCenter)
      .filter((point) =>
        current.invert(point).every((value) => value >= -1e-6 && value <= 1 + 1e-6),
      );
    if (anchors.length) {
      focused.set(effect, {
        anchors,
        dim: effect.dimOpacity ?? context.defaults.highlight.dimOpacity,
      });
    } else {
      focused.delete(effect);
    }
  }

  function decorate(element: PointElement, points: number[][], effect: G2PointEffect) {
    const anchor = pointCenter(points);
    const { radius } = effect;
    element.setAttribute('annotationBounds', {
      x: anchor[0] - radius,
      y: anchor[1] - radius,
      width: radius * 2,
      height: radius * 2,
    });
    const { sourceColor, ...paint } = effect;
    const color = sourceColor
      ? (paint.fill ?? sourceColor())
      : (solidColor(paint.fill) ?? paint.color);
    element.setAttribute('annotationPoint', { ...paint, anchor, color, owner });
  }

  function update() {
    if (disposed) return;
    const scene = context.getScene();
    // G2 copies attributes onto retained shapes and keeps exit shapes mounted during transitions.
    const elements = (scene.querySelectorAll('.element') as MarkElement[]).filter(
      (element) => !element.__removed__,
    );
    const points = elements.flatMap((element) => {
      const paint = element.getAttribute('annotationPoint') as RenderedPoint | undefined;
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
    for (const { element, paint } of points) {
      const { anchor, size, color, pulse: animated, halo } = paint;
      const { fill, stroke } = resolvePaint(context, element, paint, native, series);
      element.setAttribute('fill', fill);
      element.setAttribute('stroke', stroke);
      if (!halo) continue;
      const plot = haloLayerOrder === undefined ? undefined : element.parentNode?.parentNode;
      if (plot && haloLayer?.parentNode !== plot) {
        haloLayer?.destroy();
        haloLayer = scene.createElement('g', {
          style: { pointerEvents: 'none', zIndex: haloLayerOrder },
        });
        plot.appendChild(haloLayer);
      }
      pulse ??= createPointPulse(scene, context.defaults.pulse, update);
      pulse.add(haloLayer ?? element.parentNode!, anchor, size, color, animated);
    }
  }

  return {
    bindSourcePoints,
    trackGeometry,
    decorate,
    update,
    destroy() {
      disposed = true;
      pulse?.destroy();
      haloLayer?.destroy();
      focused.clear();
    },
  };
}

function resolvePaint<T extends object>(
  context: G2AnnotationContext<T>,
  element: MarkElement,
  { anchor, color, fill, outline, colorChannel }: RenderedPoint,
  native: NativePoint[],
  series: ReturnType<G2AnnotationContext<T>['getSeriesGeometry']>,
) {
  if (context.chartType !== 'line') {
    const covered = fill === undefined && native.some((point) => sameAnchor(point.anchor, anchor));
    return {
      fill: fill ?? (covered ? 'transparent' : color),
      stroke: covered ? 'transparent' : (outline ?? context.defaults.pointStroke),
    };
  }
  const sourceColor = () =>
    matchSourceColor(context, element, anchor, native, series, colorChannel) ?? color;
  return colorChannel === 'stroke'
    ? { fill: fill ?? 'transparent', stroke: outline ?? sourceColor() }
    : { fill: fill ?? sourceColor(), stroke: outline ?? context.defaults.pointStroke };
}

function matchSourceColor<T extends object>(
  context: G2AnnotationContext<T>,
  target: MarkElement,
  anchor: Point,
  native: NativePoint[],
  series: ReturnType<G2AnnotationContext<T>['getSeriesGeometry']>,
  channel: G2PointEffect['colorChannel'],
) {
  const selector = target.__data__.data as Partial<T> | undefined;
  const scoped =
    selector && context.mapping.series && Object.hasOwn(selector, context.mapping.series);
  const hits = native.filter((point) => matchesLinePoint(point.anchor, anchor));
  const match =
    hits.findLast(({ element }) => {
      const row = element.__data__.data as Record<string, unknown> | undefined;
      return selector && Object.entries(selector).every(([key, value]) => row?.[key] === value);
    }) ?? (scoped ? undefined : hits.at(-1));
  if (match) {
    const { element } = match;
    const color =
      solidColor(element.getAttribute(channel)) ??
      (channel === 'fill' ? solidColor(element.getAttribute('stroke')) : undefined);
    if (color) return color;
  }
  // Larger charts omit native point marks; keep the series color at an observed anchor.
  if (scoped) return context.color(selector);
  return series.findLast(({ points }) => points.some((point) => matchesLinePoint(point, anchor)))
    ?.color;
}

function pointCenter(points: number[][]): Point {
  const first = points[0];
  const last = points.at(-1)!;
  return [(first[0] + last[0]) / 2, (first[1] + last[1]) / 2];
}

function solidColor(paint: unknown) {
  return typeof paint === 'string' && paint !== 'none' && paint !== 'transparent'
    ? paint
    : undefined;
}
