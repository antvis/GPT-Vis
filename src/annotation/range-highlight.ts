import type { Point } from './layout';
import type { G2AnnotationContext, MarkElement } from './runtime/g2';

type Bounds = () => [Point, Point] | undefined;
type Region = { left: number; top: number; right: number; bottom: number; color: string };

/** Work in plot coordinates after scales, stacking, transposition and threshold paint. */
export function createRangeHighlight<T extends object>(context: G2AnnotationContext<T>) {
  const ranges: { bounds: Bounds; color: string }[] = [];
  const cleanup: (() => void)[] = [];
  let regions: Region[] = [];

  const colorAt = ([x, y]: Point) =>
    regions.findLast(
      ({ left, top, right, bottom }) =>
        x >= left - 0.002 && x <= right + 0.002 && y >= top - 0.002 && y <= bottom + 0.002,
    )?.color;

  function paint(element: MarkElement, key: 'fill' | 'stroke', color: string) {
    const original = element.getAttribute(key);
    element.setAttribute(key, color);
    cleanup.push(() => {
      if (!element.__removed__) element.setAttribute(key, original);
    });
  }

  function update() {
    const coordinate = context.getCoordinate();
    regions = ranges.flatMap(({ bounds, color }) => {
      const corners = bounds();
      if (!corners) return [];
      const [x, y] = coordinate.map(corners[0]);
      const [x1, y1] = coordinate.map(corners[1]);
      return [
        {
          left: Math.min(x, x1),
          top: Math.min(y, y1),
          right: Math.max(x, x1),
          bottom: Math.max(y, y1),
          color,
        },
      ];
    });
    if (!regions.length) return;
    const scene = context.getScene();
    for (const element of scene.querySelectorAll('.element') as MarkElement[]) {
      if (element.__removed__ || element.getAttribute('annotationKind')) continue;
      const type = element.markType;
      if (type !== 'line' && type !== 'interval' && type !== 'point') continue;
      const { min, max } = element.getLocalBounds();
      if (type === 'point') {
        const color = colorAt([(min[0] + max[0]) / 2, (min[1] + max[1]) / 2]);
        const fill = element.getAttribute('fill');
        if (color)
          paint(
            element,
            !fill || fill === 'none' || fill === 'transparent' ? 'stroke' : 'fill',
            color,
          );
        continue;
      }
      // Clip the actual native path, not a sampled polyline. This preserves vertical
      // steps, gaps, gradients and any existing threshold paint outside the region.
      const key = type === 'line' ? 'stroke' : 'fill';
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
      const [width, height] = coordinate.getSize();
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
    add: (bounds: Bounds, color: string) => ranges.push({ bounds, color }),
    colorAt,
    update,
    reset() {
      for (const undo of cleanup) undo();
      cleanup.length = 0;
      regions = [];
    },
  };
}
