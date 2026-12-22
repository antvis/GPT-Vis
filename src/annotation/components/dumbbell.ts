import type { AnnotationData } from '../../types/annotation';
import type { AnnotationComponent, AnnotationDraw } from '../registry';
import { path } from './path';

export const dumbbell: AnnotationComponent<'dumbbell'> = {
  g2: (annotations, { mapping, defaults }) => {
    const { x, y, series, data } = mapping;
    if (!series) return [];
    type Row = (typeof data)[number];
    const categories = new Map<string, Row[]>();
    for (const row of data) {
      const category = row[y];
      if (typeof category !== 'string') continue;
      const rows = categories.get(category) ?? [];
      rows.push(row);
      categories.set(category, rows);
    }

    const offsets = new Map<object, number>();
    const paths = [...categories.values()].flatMap((rows) => {
      if (rows.length !== 2) return [];
      const [a, b] = rows;
      const first = a[series];
      const second = b[series];
      if (typeof first !== 'string' || typeof second !== 'string' || first === second) return [];
      if (a[x] === b[x]) {
        offsets.set(a, first < second ? -1 : 1);
        offsets.set(b, first < second ? 1 : -1);
        return [];
      }
      const anchors = rows.map(
        (row) => ({ [y]: row[y], [series]: row[series] }) as AnnotationData<Row>,
      );
      return annotations.flatMap(({ style }) =>
        path.create<Row>({
          data: anchors,
          style: { stroke: defaults.labels.path.fill, lineWidth: 1.5, ...style },
        }),
      );
    });
    if (!offsets.size) return paths;

    // Dodge equal endpoints on their category band without changing either measurement.
    const separateTies: AnnotationDraw<'dumbbell', 'g2'> = (_, { chart, sourceMarks: [point] }) => {
      const container = chart.getContainer();
      const side = (row: object) => offsets.get(row) ?? 0;
      point.encode = {
        ...point.encode,
        dy: (row: object) =>
          side(row) * Math.min(0.26 / categories.size, 9 / (container.clientHeight || 400)),
      };
      point.labels = point.labels?.map((label: Record<string, unknown>) => ({
        ...label,
        position: (row: object) => (side(row) > 0 ? 'bottom' : 'top'),
        textBaseline: (row: object) => (side(row) > 0 ? 'top' : 'bottom'),
        style: { transform: (row: object) => `translate(0px, ${side(row) > 0 ? 3 : -3}px)` },
      }));
      return {};
    };
    return [separateTies, ...paths];
  },
};
