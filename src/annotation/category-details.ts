import { measureTextWidth } from '@antv/component';
import type { Chart, Theme } from '@antv/g2';
import type { Annotation, VisualizationOptions } from '../types';
import { getCartesianSize } from '../util/component/axis';
import { CHART_FONT_FAMILY } from '../util/tokens';
import { getOwnField } from './utils';

type CategoryRow = { category: string };
type LayoutOptions = {
  transposed: boolean;
  categoryOnY?: boolean;
  container: VisualizationOptions['container'];
  chartWidth?: number;
  chartHeight?: number;
};

/** One aligned detail cell per category; tooltip values are never truncated. */
export function getCategoryDetails<T extends object = CategoryRow>(
  data: readonly T[],
  annotations: readonly { type: string }[] | undefined,
  layoutOptions: LayoutOptions,
  theme: Theme,
) {
  const columns = (annotations ?? [])
    .filter(
      (annotation): annotation is Extract<Annotation, { type: 'sideColumns' }> =>
        annotation.type === 'sideColumns',
    )
    .flatMap((annotation) => {
      if (
        !Array.isArray(annotation.columns) ||
        annotation.columns.some((column) => typeof column?.field !== 'string')
      )
        throw new Error('Invalid annotation: sideColumns needs columns with a field name.');
      return annotation.columns;
    });
  if (!columns.length || !data.length) return { marks: [], tooltipItems: [] };

  const { transposed, categoryOnY } = layoutOptions;
  const horizontal = transposed || categoryOnY;
  const categoryOf = (row: T) => String(getOwnField(row, categoryOnY ? 'y' : 'category'));
  const rows = new Map<string, (string | null | undefined)[]>();
  for (const row of data) {
    const category = categoryOf(row);
    const cells = rows.get(category) ?? new Array<string | null | undefined>(columns.length);
    columns.forEach(({ field }, index) => {
      const value = getOwnField(row, field);
      const valid = typeof value === 'string' ? value !== '' : Number.isFinite(value);
      if (!valid) return;
      const text = String(value);
      if (cells[index] === undefined) cells[index] = text;
      else if (cells[index] !== text) cells[index] = null;
    });
    rows.set(category, cells);
  }
  let visibleCategories: Set<string> | undefined;
  const titles = columns.map(({ field, title }) => title ?? field);
  const tooltipItems = titles.map((name, i) => (row: T) => ({
    name,
    value: rows.get(categoryOf(row))?.[i] ?? '-',
  }));

  const font = { fontFamily: theme.label?.fontFamily ?? CHART_FONT_FAMILY, fontSize: 11 };
  const style = {
    ...font,
    fill: theme.axis?.labelFill ?? theme.label?.fill ?? '#4B5563',
    stroke: 'none',
    pointerEvents: 'none',
    textBaseline: 'middle',
    wordWrap: true,
    maxLines: 1,
    textOverflow: 'ellipsis',
  };
  const naturalWidths = titles.map((title, index) => {
    if (!horizontal) return 0;
    const measure = (text: string) =>
      typeof document === 'undefined' ? text.length * 7 : measureTextWidth(text, font);
    let width = measure(title) + 5;
    for (const values of rows.values()) width = Math.max(width, measure(values[index] ?? ''));
    return Math.min(120, Math.max(34, Math.ceil(width) + 10));
  });

  const lineHeight = 17;
  const layout = () => {
    const { width, height } = getCartesianSize(layoutOptions);
    const columnWidth = Math.floor((width * 0.36 - 12) / columns.length);
    const slotWidth = Math.floor((width - 84) / rows.size) - 8;
    const widths = naturalWidths.map((value) => Math.min(value, columnWidth));
    const totalWidth = widths.reduce((sum, next) => sum + next, 0);
    const visible = horizontal
      ? width >= 380 && columnWidth >= 48 && (height - 100) / rows.size >= 15
      : width >= 360 && slotWidth >= 80 && lineHeight * columns.length < height / 4;
    return { visible, widths, totalWidth, slotWidth };
  };
  // Text uses the same band center as the primary marks but a constant (unscaled) value position.
  const baseMark = { type: 'text', animate: false, tooltip: false };
  const fixedPosition = { type: 'identity', independent: true };
  // G2 applies legend filters to every mark with the source color scale key.
  const detailColor = { key: 'category-detail' };
  const categoryChannel = categoryOnY ? 'y' : 'x';
  const valueChannel = categoryOnY ? 'x' : 'y';
  const edge = categoryOnY ? 1 : 0;
  const marks = titles.flatMap((title, index) => {
    const cells = [...rows].map(([category, fields]) => ({
      category,
      text: !fields[index] ? '' : horizontal ? fields[index] : `${title}: ${fields[index]}`,
    }));
    const shiftX = () =>
      12 +
      layout()
        .widths.slice(0, index)
        .reduce((sum, next) => sum + next, 0);
    const cellStyle = {
      ...style,
      textAlign: horizontal ? 'left' : 'center',
      wordWrapWidth: () => (horizontal ? layout().widths[index] - 8 : layout().slotWidth),
      visibility: (cell?: { category?: string }) =>
        layout().visible &&
        (!visibleCategories ||
          (cell?.category === undefined
            ? visibleCategories.size > 0
            : visibleCategories.has(cell.category)))
          ? 'visible'
          : 'hidden',
      labelTransform: () =>
        horizontal
          ? `translate(${shiftX()}px, 0px)`
          : `translate(0px, ${-10 - index * lineHeight}px)`,
    };
    const cellMark = {
      ...baseMark,
      data: cells,
      encode: { [categoryChannel]: 'category', [valueChannel]: edge, text: 'text' },
      axis: { [valueChannel]: false },
      scale: { [valueChannel]: fixedPosition, color: detailColor },
      style: cellStyle,
    };
    if (!horizontal) return [cellMark];
    return [
      cellMark,
      {
        ...baseMark,
        data: [{ text: title }],
        encode: { [categoryChannel]: 0, [valueChannel]: edge, text: 'text' },
        axis: false,
        scale: { x: fixedPosition, y: fixedPosition, color: detailColor },
        style: {
          ...cellStyle,
          fontWeight: 'bold',
          labelTransform: () => `translate(${shiftX()}px, -12px)`,
        },
      },
    ];
  });

  const view = () => {
    const { visible, totalWidth } = layout();
    return {
      insetTop: visible ? (horizontal ? 22 : columns.length * lineHeight + 4) : 0,
      ...(horizontal ? { marginRight: visible ? 18 + totalWidth : 16 } : {}),
    };
  };
  return {
    marks,
    tooltipItems,
    view: view(),
    onVisibleData(visible: readonly T[]) {
      visibleCategories = new Set(visible.map(categoryOf));
    },
    bind(chart: Chart) {
      chart.on('beforechangesize', () => {
        for (const [key, value] of Object.entries(view())) chart.attr(key, value);
      });
    },
  };
}
