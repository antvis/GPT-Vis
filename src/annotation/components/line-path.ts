import type { MarkComponent, ShapeComponent } from '@antv/g2';
import type { Point } from '../layout';
import type { G2AnnotationContext, MarkOptions } from '../runtime';

type Context = Pick<G2AnnotationContext<object>, 'library' | 'getScene'>;
type Coordinate = Parameters<G2AnnotationContext<object>['position']>[1];

/** Use G2's curve construction for both event intersections and crossing bands. */
export function linePaths(
  points: Point[],
  context: Context,
  coordinate: Coordinate,
  style?: MarkOptions['style'],
): Point[][] {
  const type = style?.shape;
  if (type !== 'smooth' && type !== 'hv' && type !== 'vh' && type !== 'hvh') {
    const paths: Point[][] = [];
    let active: Point[] | undefined;
    for (const point of points) {
      if (!point.every(Number.isFinite)) {
        if (!style?.connect) active = undefined;
        continue;
      }
      if (!active) paths.push((active = []));
      active.push(point);
    }
    return paths;
  }
  const line = context.library['mark.line'] as MarkComponent;
  const shape = line.props!.shape![type];
  const element = shape({ connect: style?.connect }, {
    document: context.getScene(),
    coordinate,
  } as NonNullable<Parameters<ShapeComponent>[1]>)(points, {}, { color: 'none', lineWidth: 0 });
  try {
    // Detached G2 shapes carry the original D3 commands, before G parses the style.
    const path = element.getAttribute('d');
    if (typeof path !== 'string') return [];
    const paths: Point[][] = [];
    for (const [, command, values] of path.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
      if (command === 'Z') continue; // D3 closes paths containing a single observation.
      const coordinates = (values.match(/[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g) ?? []).map(
        Number,
      );
      const end: Point = [coordinates.at(-2)!, coordinates.at(-1)!];
      if (command === 'M') paths.push([end]);
      else if (command === 'L') paths.at(-1)!.push(end);
      else {
        const current = paths.at(-1)!;
        flattenCubic(
          current.at(-1)!,
          [coordinates[0], coordinates[1]],
          [coordinates[2], coordinates[3]],
          end,
          current,
        );
      }
    }
    return paths;
  } finally {
    element.destroy();
  }
}

/** Subdivide in screen pixels so marker and fill errors remain below a visible pixel. */
function flattenCubic(a: Point, b: Point, c: Point, d: Point, points: Point[], depth = 0) {
  const length = Math.hypot(d[0] - a[0], d[1] - a[1]);
  const distance = (p: Point) =>
    length
      ? Math.abs((d[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (d[1] - a[1])) / length
      : Math.hypot(p[0] - a[0], p[1] - a[1]);
  if (depth >= 16 || Math.max(distance(b), distance(c)) <= 0.1) {
    points.push(d);
    return;
  }
  const middle = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ab = middle(a, b),
    bc = middle(b, c),
    cd = middle(c, d);
  const abc = middle(ab, bc),
    bcd = middle(bc, cd),
    center = middle(abc, bcd);
  flattenCubic(a, ab, abc, center, points, depth + 1);
  flattenCubic(center, bcd, cd, d, points, depth + 1);
}
