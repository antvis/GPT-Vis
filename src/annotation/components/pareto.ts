import { format } from '@antv/vendor/d3-format';
import type { AnnotationData } from '../../types/annotation';
import { resolveChartLocale } from '../../util/locale';
import { formatCompactNumber } from '../../util/number-format';
import type { AnnotationComponent, AnnotationDraw } from '../registry';
import type { MarkOptions } from '../runtime/g2';
import { point } from './point';

const formatShare = format('.1~%');
const SHARE_EPSILON = 1e-12;

export const pareto: AnnotationComponent<'pareto'> = {
  g2: (annotations, { mapping, defaults, locale }) => {
    if (annotations.length !== 1) throw new Error('A column chart supports one Pareto annotation.');
    const [{ threshold, label, style }] = annotations;
    if (!isRatio(threshold)) throw new Error('Pareto threshold must be between 0 and 1.');
    const { x, y, data, series } = mapping;
    type Row = (typeof data)[number];
    if (series) throw new Error('Pareto needs a single, ungrouped column series.');
    const categories = data.map((row) => row[x]);
    if (new Set(categories).size !== categories.length)
      throw new Error('Pareto categories must be unique and in display rank order.');

    const { cumulative, cutoff } = accumulate(
      data.map((row) => row[y]),
      threshold,
    );
    const chinese = resolveChartLocale(locale) === 'zh-CN';
    const individualName = chinese ? '单项占比' : 'Individual share';
    const cumulativeName = chinese ? '累计占比' : 'Cumulative share';
    const {
      stroke = defaults.palette[1] ?? defaults.stroke,
      lineWidth = defaults.lineWidth.path,
      ...labelStyle
    } = style ?? {};
    let lineVisible = true;

    const drawSeries: AnnotationDraw<'pareto', 'g2'> = (
      _,
      { sourceMarks: [column], formatValueAxis },
    ) => {
      const fill = typeof column.style?.fill === 'string' ? column.style.fill : defaults.stroke;
      const scale = {
        x: { type: 'band', domain: categories },
        y: { type: 'linear', domain: [0, 1], nice: false, tickCount: 6, formatter: formatShare },
        color: { domain: ['individual', 'cumulative'], range: [fill, stroke] },
      };
      const legend = {
        color: {
          labelFormatter: (value: string) =>
            value === 'individual' ? individualName : cumulativeName,
          itemMarker: (value: string) => (value === 'individual' ? 'rect' : 'smooth'),
        },
      };
      column.encode = { ...column.encode, color: () => 'individual' };
      column.scale = { ...column.scale, ...scale };
      column.legend = legend;
      formatValueAxis(formatShare);
      column.labels = column.labels?.map((item: Record<string, unknown>) =>
        item.formatter === formatCompactNumber ? { ...item, formatter: formatShare } : item,
      );
      column.tooltip = {
        items: [
          (row: Row) => ({ name: individualName, value: formatShare(Number(row[y])) }),
          ...(column.tooltip?.items?.slice(1) ?? []),
        ],
      };

      if (cutoff >= 0 && cutoff < categories.length - 1) {
        const dimmed = new Set(categories.slice(cutoff + 1));
        const opacity = column.style?.opacity;
        column.style = {
          ...column.style,
          opacity: (row: Row, ...args: unknown[]) =>
            Number((typeof opacity === 'function' ? opacity(row, ...args) : opacity) ?? 1) *
            (dimmed.has(row[x]) ? defaults.highlight.dimOpacity : 1),
        };
      }

      const line: MarkOptions = {
        type: 'line',
        data: cumulative.map((share, index) => ({ category: categories[index], share })),
        encode: { x: 'category', y: 'share', color: () => 'cumulative' },
        scale,
        legend,
        tooltip: {
          items: [
            (row: { share: number }) => ({ name: cumulativeName, value: formatShare(row.share) }),
          ],
        },
        style: { stroke, lineWidth, lineJoin: 'round' },
        animate: false,
        // G2 passes the line's geometry after legend filtering, before drawing the marker.
        children: (points: unknown[]) => {
          lineVisible = points.length > 0;
          return [];
        },
      };
      return { marks: [line] };
    };

    if (!data.length) return drawSeries;
    const marker =
      cutoff < 0
        ? []
        : point.create(
            {
              data: { [x]: categories[cutoff], [y]: cumulative[cutoff] } as AnnotationData<Row>,
              dropTo: ['x'],
              label: label ?? formatShare(cumulative[cutoff]),
              style: { ...labelStyle, stroke, fill: stroke },
            },
            { visible: () => lineVisible, halo: false, layer: 'symbol' },
          );
    const percent = formatShare(threshold);
    return [
      drawSeries,
      ...marker,
      {
        type: 'thresholdY',
        threshold,
        label: chinese ? `${percent} 门槛` : `${percent} threshold`,
      },
    ];
  },
};

function accumulate(shares: unknown[], threshold: number) {
  let total = 0;
  let lastPositive = -1;
  const cumulative = shares.map((share, index) => {
    if (!isRatio(share)) throw new Error('Pareto column shares must be finite ratios in [0, 1].');
    if (share > 0) lastPositive = index;
    total += share;
    return Math.min(total, 1);
  });
  if (lastPositive < 0) return { cumulative, cutoff: -1 };
  if (Math.abs(total - 1) > SHARE_EPSILON)
    throw new Error('Pareto requires the full set of column shares summing to 1.');
  // Correct floating-point noise at 100%, including trailing zero-share categories.
  cumulative.fill(1, lastPositive);
  const cutoff =
    threshold === 1
      ? cumulative.findIndex((value) => value === 1)
      : cumulative.findIndex(
          (value) => value >= threshold || (value > 0 && threshold - value <= SHARE_EPSILON),
        );
  return { cumulative, cutoff };
}

function isRatio(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value <= 1;
}
