import {
  Chart,
  type MarkComponent,
  type ShapeComponent,
  type SingleMark,
  type Theme,
} from '@antv/g2';
import { getCategoryDetails } from '../../annotation';
import type { RendererAnnotation } from '../../annotation/registry';
import { getThemeObject } from '../../theme/g2';
import type {
  DataLabelConfig,
  ThemeStyle,
  VisualizationOptions,
  VisualizationTheme,
} from '../../types';
import { getAxis, getLabels } from '../../util';
import { resolveContainer } from '../../util/container';
import { formatCompactNumber } from '../../util/number-format';
import { prepareBulletRows } from './rows';

export interface BulletDataItem {
  category: string;
  /** Drawn from zero. The first measure is emphasized and labeled. */
  measures?: readonly number[];
  targets?: readonly number[];
  /** Continuous band thresholds. A positive first threshold starts at zero. */
  ranges?: readonly number[];
}

type BulletRow = BulletDataItem | (BulletDataItem & Record<string, unknown>);

export interface BulletConfig<T extends BulletDataItem = BulletRow> {
  type?: 'bullet';
  data: readonly T[];
  /** Categories read down the page by default. */
  orientation?: 'horizontal' | 'vertical';
  annotations?: RendererAnnotation<T, 'g2', 'bullet'>[];
  label?: DataLabelConfig;
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
}

export interface BulletInstance {
  render: <T extends BulletDataItem>(config: BulletConfig<T>) => void;
  destroy: () => void;
}

export const Bullet = ({
  container: target,
  width,
  height,
  theme,
  locale,
}: VisualizationOptions): BulletInstance => {
  const container = resolveContainer(target);
  let chart: Chart | undefined;

  return {
    render(config) {
      if (config.annotations?.some(({ type }) => type !== 'sideColumns'))
        throw new Error('Invalid bullet annotation: only sideColumns is supported.');
      chart?.destroy();
      chart = new Chart({ container, width, height, autoFit: true });
      const transposed = config.orientation !== 'vertical';
      const { rows, measures, targets, ranges, values, measureNames } = prepareBulletRows(
        config.data ?? [],
        locale,
      );
      const appearance = getThemeObject('bullet', config.theme ?? theme, config.style);
      const { theme: rendererTheme } = appearance;
      const layout = { container, chartWidth: width, chartHeight: height, transposed };
      const details = getCategoryDetails(
        rows.map(({ source }) => source),
        config.annotations,
        layout,
        rendererTheme,
      );
      const cartesian = getAxis(
        {
          ...layout,
          chart: { type: 'bullet', transposed, values },
          xValues: rows.map(({ category }) => category),
          axisXTitle: config.axisXTitle,
          axisYTitle: config.axisYTitle,
        },
        rendererTheme,
      );

      const ink =
        typeof rendererTheme.label?.fill === 'string' ? rendererTheme.label.fill : '#1F2937';
      const shape = transposed ? 'line' : 'hyphen';
      const colors = rendererTheme.category10 as string[];
      const hasMeasureLegend =
        measures.some(({ order }) => order > 0) || (measures.length > 0 && targets.length > 0);
      const { fill: actualFill, ...intervalStyle } = appearance.mark.interval;
      const {
        stroke: targetStroke = ink,
        size: targetSize = 11,
        ...pointStyle
      } = appearance.mark.point;
      const inactive = { animate: false, tooltip: false };
      const fixedSpan = {
        type: 'interval',
        encode: { x: 'category', y: 0, y1: 1 },
        scale: { y: { type: 'identity', independent: true } },
        axis: { y: false },
      };
      const track = {
        ...fixedSpan,
        ...inactive,
        data: rows.filter(
          ({ source }) =>
            source.ranges === undefined || (Array.isArray(source.ranges) && !source.ranges.length),
        ),
        style: {
          fill: ink,
          fillOpacity: 0.09,
          maxWidth: 26,
          radius: 1,
          stroke: 'none',
          pointerEvents: 'none',
        },
        zIndex: -2,
      };
      const bands = {
        ...inactive,
        type: 'interval',
        data: ranges,
        encode: { x: 'category', y: 'to', y1: 'from' },
        style: {
          fill: ink,
          fillOpacity: (row: (typeof ranges)[number]) => 0.27 - 0.17 * row.rank,
          maxWidth: 26,
          radius: 0,
          stroke: 'none',
          pointerEvents: 'none',
        },
        zIndex: -2,
      };
      const actuals = {
        ...inactive,
        type: measureInterval(chart, measures, rendererTheme),
        data: measures,
        encode: { x: 'category', y: 'value', color: 'name' },
        scale: {
          color: {
            domain: measureNames,
            range: actualFill ? measureNames.map(() => actualFill) : colors,
          },
        },
        legend: { color: hasMeasureLegend ? { title: false, itemMarker: 'square' } : false },
        labels: getLabels(rendererTheme, {
          type: transposed ? 'bar' : 'column',
          label: config.label,
          buildText: (format) => (row: (typeof measures)[number]) =>
            row.order === 0 ? format(row.value) : '',
          hasExplicitLabelFill: appearance.hasExplicitLabelFill,
        }),
        style: {
          radius: 1,
          ...intervalStyle,
          pointerEvents: 'none',
        },
      };
      const ticks = {
        ...inactive,
        type: 'point',
        data: targets,
        encode: { x: 'category', y: 'value', size: targetSize, color: 'reference' },
        scale: { color: { key: 'bullet-target', range: [targetStroke] } },
        legend: { color: { title: false, itemMarker: shape, itemMarkerLineWidth: 2 } },
        style: {
          shape,
          lineWidth: 2,
          ...pointStyle,
          lineDash: (row: (typeof targets)[number]) => (row.order === 0 ? [] : [3, 2]),
          pointerEvents: 'none',
        },
        zIndex: 1,
      };

      // Capture one hover band per row without adding synthetic values to the metric scale.
      const hover = {
        ...fixedSpan,
        data: rows,
        animate: false,
        zIndex: 2,
        style: { fill: 'transparent', stroke: 'none', pointerEvents: 'all' },
        state: { active: { fill: ink, fillOpacity: 0.045 } },
        tooltip: {
          title: (row: (typeof rows)[number]) => row.category,
          items: [
            ...tooltipSlots(rows, 'measures', (item) => ({
              name: item.name,
              value: formatCompactNumber(item.value),
              color: actualFill ?? colors[measureNames.indexOf(item.name) % colors.length],
            })),
            ...tooltipSlots(rows, 'targets', (item) => ({
              name: item.name,
              value: formatCompactNumber(item.value),
              color: targetStroke,
            })),
            ...tooltipSlots(rows, 'ranges', (item) => ({
              name: item.name,
              value: `${formatCompactNumber(item.from)} - ${formatCompactNumber(item.to)}`,
              color: ink,
            })),
            ...details.tooltipItems,
          ],
        },
      };
      chart.options({
        type: 'view',
        ...details.view,
        title: config.title ? { title: config.title, subtitle: config.subtitle } : '',
        ...(transposed ? { coordinate: { transform: [{ type: 'transpose' }] } } : {}),
        scale: {
          x: { type: 'band', domain: rows.map(({ category }) => category) },
          y: { type: 'linear', ...cartesian.valueScale },
        },
        axis: cartesian.axis,
        interaction: {
          tooltip: {
            shared: false,
            series: false,
            wait: 0,
            filter: ({ value }: { value: unknown }) => value !== '',
          },
          elementHighlight: { background: false },
          legendFilter: false,
        },
        theme: rendererTheme,
        children: [
          track,
          bands,
          ...cartesian.referenceMarks,
          actuals,
          ...(targets.length ? [ticks] : []),
          ...details.marks,
          hover,
        ],
      } as Parameters<Chart['options']>[0]);
      details.bind?.(chart);
      bindTouchTooltip(chart);
      chart.render();
    },
    destroy() {
      chart?.destroy();
      chart = undefined;
    },
  };
};

type PreparedRow = ReturnType<typeof prepareBulletRows>['rows'][number];

/** Fit nested measures to the actual G2 band; equal width caps hide the shorter measure. */
function measureInterval(
  chart: Chart,
  measures: ReturnType<typeof prepareBulletRows>['measures'],
  theme: Theme,
) {
  const interval = chart.getContext().library!['mark.interval'] as MarkComponent;
  const mark: MarkComponent = (options) => {
    const draw = interval(options) as SingleMark;
    return (index, scale, value, coordinate) => {
      const band = scale.x as {
        invert(value: number): unknown;
        getBandWidth(value: unknown): number;
      };
      const [x0, y0] = coordinate.map([0, 0]);
      const [x1, y1] = coordinate.map([1, 0]);
      const span = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
      const nativeWidth = coordinate.getSize()[0];
      const size = value.x.map((x, i) => {
        const available = band.getBandWidth(band.invert(Number(x))) * span;
        const { order, count } = measures[i];
        const maxWidth = Math.min(23, 14 + 5 * (count - 1));
        const fraction = count > 1 ? order / (count - 1) : 0;
        const thickness =
          (14 + (maxWidth - 14) * fraction) * Math.min(1, (0.88 * available) / maxWidth);
        // The native interval size channel normalizes by canvas width, even after transpose.
        return (thickness * nativeWidth) / span;
      });
      return draw(index, scale, { ...value, size }, coordinate);
    };
  };
  // G2 resolves theme defaults by string mark name, so pass the native defaults explicitly.
  const props = interval.props!;
  const shapes = Object.entries(props.shape ?? {}).map(([name, shape]) => {
    const themed: ShapeComponent = (options, context) => {
      const draw = shape(options, context);
      const defaults = theme.interval?.[name] ?? theme.interval?.[props.defaultShape!];
      return (points, value, _theme, point2d) =>
        draw(points, value, { color: theme.color, ...defaults }, point2d);
    };
    themed.props = shape.props;
    return [name, themed];
  });
  mark.props = { ...props, shape: Object.fromEntries(shapes) };
  return mark;
}

/** G2 hides hover tooltips on pointerup. Reopen the tapped row after that native event. */
function bindTouchTooltip(chart: Chart) {
  if (typeof document === 'undefined') return;
  const element = chart.getContainer();
  const { ownerDocument } = element;
  const window = ownerDocument.defaultView!;
  let frame = 0;
  const hide = () => {
    window.cancelAnimationFrame(frame);
    chart.emit('tooltip:hide');
  };
  const onOutside = ({ target }: PointerEvent) => {
    if (!element.contains(target as Node)) hide();
  };
  const onEscape = ({ key }: KeyboardEvent) => {
    if (key === 'Escape') hide();
  };
  chart.on(
    'element:pointertap',
    (event: { pointerType?: string; data?: { data?: PreparedRow } }) => {
      if (event.pointerType !== 'touch' || !event.data?.data?.source) return;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => chart.emit('tooltip:show', { data: event.data }));
    },
  );
  ownerDocument.addEventListener('pointerdown', onOutside);
  ownerDocument.addEventListener('keydown', onEscape);
  chart.on('beforedestroy', () => {
    window.cancelAnimationFrame(frame);
    ownerDocument.removeEventListener('pointerdown', onOutside);
    ownerDocument.removeEventListener('keydown', onEscape);
  });
}

function tooltipSlots<K extends 'measures' | 'targets' | 'ranges'>(
  rows: PreparedRow[],
  key: K,
  itemOf: (item: PreparedRow[K][number]) => { name: string; value: string; color: string },
) {
  const count = rows.reduce((max, row) => Math.max(max, row[key].length), 0);
  return Array.from({ length: count }, (_, i) => (row: PreparedRow) => {
    const item = row[key][i];
    return item ? itemOf(item) : { name: '', value: '' };
  });
}
