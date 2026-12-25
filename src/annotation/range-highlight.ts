import { pixelTolerance, pointCenter, type Point } from './layout';
import type { G2AnnotationContext, MarkElement } from './runtime/g2';

type Region = { left: number; top: number; right: number; bottom: number; color: string };

/** Work in plot coordinates after scales, stacking, transposition and threshold paint. */
export function createRangeHighlight(
  context: Pick<
    G2AnnotationContext<object>,
    'getCoordinate' | 'getScene' | 'getSourcePaintChannels'
  >,
) {
  const ranges: (Region | undefined)[] = [];
  const cleanup: (() => void)[] = [];
  let regions: Region[] = [];

  // Reserve declaration order once. G2 supplies the background's four plot corners on each layout.
  function register(color: string) {
    const index = ranges.push(undefined) - 1;
    return (corners?: number[][]) => {
      if (!corners?.length) {
        ranges[index] = undefined;
        return;
      }
      const [[x, y], , [x1, y1]] = corners;
      ranges[index] = {
        left: Math.min(x, x1),
        top: Math.min(y, y1),
        right: Math.max(x, x1),
        bottom: Math.max(y, y1),
        color,
      };
    };
  }

  const colorAt = ([x, y]: Point) =>
    regions.findLast(
      ({ left, top, right, bottom }) =>
        x >= left - pixelTolerance &&
        x <= right + pixelTolerance &&
        y >= top - pixelTolerance &&
        y <= bottom + pixelTolerance,
    )?.color;

  function paint(element: MarkElement, key: 'fill' | 'stroke', color: string) {
    const original = element.getAttribute(key);
    element.setAttribute(key, color);
    cleanup.push(() => {
      if (!element.__removed__) element.setAttribute(key, original);
    });
  }

  function update() {
    regions = ranges.filter((range): range is Region => range !== undefined);
    if (!regions.length) return;
    const scene = context.getScene();
    const [width, height] = context.getCoordinate().getSize();
    for (const [element, key] of context.getSourcePaintChannels()) {
      const type = element.markType;
      if (type === 'point') {
        const color = colorAt(pointCenter(element.__data__.points));
        if (color) paint(element, key, color);
        continue;
      }
      if (type !== 'line' && type !== 'interval') continue;
      // Clip the actual native path, not a sampled polyline. This preserves vertical
      // steps, gaps, gradients and any existing threshold paint outside the region.
      const { min, max } = element.getLocalBounds();
      const hits = regions.filter(
        (r) => r.left <= max[0] && r.right >= min[0] && r.top <= max[1] && r.bottom >= min[1],
      );
      const last = hits.at(-1);
      if (!last) continue;
      if (
        last.left <= min[0] &&
        last.right >= max[0] &&
        last.top <= min[1] &&
        last.bottom >= max[1]
      ) {
        paint(element, key, last.color);
        continue;
      }
      // A detached G clip path lives in canvas space rather than the plot group.
      const parent = element.parentNode as MarkElement;
      const [dx, dy] = parent.getPosition();
      const bleed = type === 'line' ? Number(element.getAttribute('lineWidth') ?? 1) : 0;
      for (const { left, top, right, bottom, color } of hits) {
        if (right <= left || bottom <= top) continue;
        const x = left <= 0 ? left - bleed : left;
        const y = top <= 0 ? top - bleed : top;
        const clipStyle = {
          x: x + dx,
          y: y + dy,
          width: right - x + (right >= width ? bleed : 0),
          height: bottom - y + (bottom >= height ? bleed : 0),
          pointerEvents: 'none' as const,
        };
        const clip = scene.createElement('rect', { style: clipStyle });
        const layer = element.cloneNode();
        layer.className = '';
        layer.setAttribute('pointerEvents', 'none');
        layer.setAttribute(key, color);
        layer.setAttribute('clipPath', clip);
        parent.appendChild(layer);
        cleanup.push(() => {
          layer.destroy();
          clip.destroy();
        });
      }
    }
  }

  return {
    register,
    colorAt,
    update,
    reset() {
      for (const undo of cleanup) undo();
      cleanup.length = 0;
      regions = [];
    },
  };
}
