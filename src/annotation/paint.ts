import { pixelTolerance, pointCenter, type Point } from './layout';
import type { G2AnnotationContext, MarkElement, Scene } from './runtime';

type Channel = 'fill' | 'stroke';
type PaintTransform = (element: MarkElement, base: string) => string | undefined;
type Region = {
  left: number;
  top: number;
  right: number;
  bottom: number;
  color: string;
  targets: readonly ('line' | 'interval' | 'point')[];
};

/** One pass per view: transform native paint, then overlay regions in declaration order. */
export function createMarkPaint(pointChannel: Channel) {
  const transforms: PaintTransform[] = [];
  const overlays: (Region | undefined)[] = [];
  const undo: (() => void)[] = [];
  let pointRegions: Region[] = [];

  // Reserve declaration order once. G2 supplies the background's four plot corners on each layout.
  function overlay(targets: Region['targets'], color: string) {
    const index = overlays.push(undefined) - 1;
    return ([corners]: number[][][]) => {
      if (!corners?.length) {
        overlays[index] = undefined;
        return;
      }
      const [[x, y], , [x1, y1]] = corners;
      overlays[index] = {
        left: Math.min(x, x1),
        top: Math.min(y, y1),
        right: Math.max(x, x1),
        bottom: Math.max(y, y1),
        color,
        targets,
      };
    };
  }

  const pointColorAt = ([x, y]: Point) =>
    pointRegions.findLast(
      ({ left, top, right, bottom }) =>
        x >= left - pixelTolerance &&
        x <= right + pixelTolerance &&
        y >= top - pixelTolerance &&
        y <= bottom + pixelTolerance,
    )?.color;

  function cleanup() {
    for (const restore of undo) restore();
    undo.length = 0;
    pointRegions = [];
  }

  function update(context: Pick<G2AnnotationContext<object>, 'getCoordinate' | 'getScene'>) {
    if (!transforms.length && !overlays.length) return;
    cleanup();
    const regions = overlays.filter((region): region is Region => region !== undefined);
    if (!transforms.length && !regions.length) return;
    pointRegions = regions.filter(({ targets }) => targets.includes('point'));
    const scene = context.getScene();
    const size = context.getCoordinate().getSize();
    for (const element of scene.querySelectorAll('.element') as MarkElement[]) {
      if (element.__removed__ || element.getAttribute('annotationKind')) continue;
      const type = element.markType;
      if (type !== 'line' && type !== 'interval' && type !== 'area' && type !== 'point') continue;
      const key = type === 'point' ? pointChannel : type === 'line' ? 'stroke' : 'fill';
      const original = element.getAttribute(key);
      let color = original as string;
      for (const transform of transforms) color = transform(element, color) ?? color;
      if (type === 'point' && pointRegions.length) {
        color = pointColorAt(pointCenter(element.__data__.points)) ?? color;
      } else if (regions.length && (type === 'line' || type === 'interval')) {
        color = overlayPath(scene, element, type, key, regions, size) ?? color;
      }
      if (color !== original) {
        element.setAttribute(key, color);
        undo.push(() => {
          if (!element.__removed__) element.setAttribute(key, original);
        });
      }
    }
  }

  // Fully covered marks can use a solid color. Clip partial hits on the native path
  // to preserve curves, gaps and any underlying gradients outside the region.
  function overlayPath(
    scene: Scene,
    element: MarkElement,
    type: 'line' | 'interval',
    key: Channel,
    regions: Region[],
    [width, height]: number[],
  ) {
    const { min, max } = element.getLocalBounds();
    const hits = regions.filter(
      (r) =>
        r.targets.includes(type) &&
        r.left <= max[0] &&
        r.right >= min[0] &&
        r.top <= max[1] &&
        r.bottom >= min[1],
    );
    const last = hits.at(-1);
    if (!last) return;
    if (
      last.left <= min[0] &&
      last.right >= max[0] &&
      last.top <= min[1] &&
      last.bottom >= max[1]
    ) {
      return last.color;
    }
    // A clone made during pathIn keeps the initial invisible dash pattern forever.
    const animations = type === 'line' ? element.getAnimations() : [];
    const draw = () => drawOverlays(scene, element, key, hits, width, height);
    if (!animations.length) return draw();
    let active = true;
    undo.push(() => {
      active = false;
    });
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (active && !element.__removed__) draw();
    });
  }

  function drawOverlays(
    scene: Scene,
    element: MarkElement,
    key: Channel,
    hits: Region[],
    width: number,
    height: number,
  ) {
    // A detached G clip path lives in canvas space rather than the plot group.
    const parent = element.parentNode as MarkElement;
    const [dx, dy] = parent.getPosition();
    const bleed = key === 'stroke' ? Number(element.getAttribute('lineWidth') ?? 1) : 0;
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
      undo.push(() => {
        layer.destroy();
        clip.destroy();
      });
    }
  }

  return {
    transform(fn: PaintTransform) {
      transforms.push(fn);
    },
    overlay,
    pointColorAt,
    update,
    cleanup,
  };
}
