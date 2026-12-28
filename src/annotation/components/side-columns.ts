import { measureTextWidth } from '@antv/component';
import type { Theme } from '@antv/g2';
import type { AnnotationData } from '../../types/annotation';
import { getCartesianSize } from '../../util/component/axis';
import type { AnnotationComponent, AnnotationDraw } from '../registry';

export const sideColumns: AnnotationComponent<'sideColumns'> = {
  g2: () => drawG2,
};

const side = {
  minWidth: 380,
  minPlotWidth: 64,
  minCell: 48,
  minRow: 15,
  heightReserve: 100,
  widthShare: 0.36,
  gap: 12,
  cellPadding: 8,
  header: 22,
  margin: 18,
  collapsedMargin: 16,
};
const above = {
  minWidth: 360,
  minSlot: 80,
  axisReserve: 84,
  gap: 8,
  lineHeight: 17,
  heightShare: 0.25,
};

/** One aligned detail cell per category; tooltip values are never truncated. */
const drawG2: AnnotationDraw<'sideColumns', 'g2'> = (annotations, context) => {
  const { chart, chartType, mapping, defaults, viewOptions, isVisible, mini } = context;
  const { data } = mapping;
  type Row = (typeof data)[number];
  const columns = annotations.flatMap(({ columns }) => {
    if (
      !Array.isArray(columns) ||
      columns.some((column) => !column?.field || typeof column.field !== 'string')
    )
      throw new Error('Invalid annotation: sideColumns needs columns with a field name.');
    return columns;
  });
  if (!columns.length || !data.length) return {};

  const categoryOnY = chartType === 'scatter';
  // G2 keeps the coordinate on the interval when it wraps a single mark in a view.
  const coordinate = viewOptions.coordinate ?? context.sourceMarks[0].coordinate;
  const horizontal =
    categoryOnY ||
    coordinate?.transform?.some(({ type }: { type: string }) => type === 'transpose');
  const categoryField = categoryOnY ? mapping.y : mapping.x;
  const categoryOf = (row: Row) => String(row[categoryField]);
  const rows = new Map<string, (string | null | undefined)[]>();
  for (const row of data) {
    const category = categoryOf(row);
    const cells = rows.get(category) ?? new Array<string | null | undefined>(columns.length);
    columns.forEach(({ field }, index) => {
      if (!Object.hasOwn(row, field)) return;
      const value = row[field as keyof Row];
      const valid = typeof value === 'string' ? value !== '' : Number.isFinite(value);
      if (!valid) return;
      const text = String(value);
      if (cells[index] === undefined) cells[index] = text;
      else if (cells[index] !== text) cells[index] = null;
    });
    rows.set(category, cells);
  }
  const titles = columns.map(({ field, title }) => title ?? field);
  const tooltipItems = titles.map((name, i) => (row: Row) => ({
    name: name || columns[i].field,
    value: rows.get(categoryOf(row))?.[i] ?? '-',
  }));

  context.appendTooltipItems(tooltipItems.filter((_, i) => columns[i].tooltip !== false));

  const theme = viewOptions.theme as Theme;
  const font = {
    fontFamily: defaults.fontFamily,
    fontSize: mini ? Number(theme.label?.fontSize ?? 12) : 11,
    ...(mini && { fontWeight: theme.label?.fontWeight }),
  };
  const rowHeight = Math.max(side.minRow, Math.ceil(font.fontSize * 1.25));
  const header = titles.some(Boolean) ? Math.max(side.header, rowHeight + 4) : 0;
  const style = {
    ...font,
    fill: (mini ? undefined : theme.axis?.labelFill) ?? theme.label?.fill ?? '#4B5563',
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

  const { lineHeight } = above;
  const gap = mini ? 10 : side.gap;
  const margin = mini ? gap - side.cellPadding + 2 : side.margin;
  const fitsPlot = (width: number, height: number) =>
    width >= side.minPlotWidth && height >= rows.size * rowHeight;
  const measureLayout = () => {
    const { width, height } = getCartesianSize({ container: chart.getContainer() });
    const columnWidth = Math.floor(
      (width * (mini ? 0.45 : side.widthShare) - gap) / columns.length,
    );
    const slotWidth = Math.floor((width - above.axisReserve) / rows.size) - above.gap;
    const widths = naturalWidths.map((value) => Math.min(value, columnWidth));
    let totalWidth = 0;
    const offsets = widths.map((width, i) => {
      const align = columns[i].align;
      const offset =
        totalWidth +
        gap +
        (width - side.cellPadding) * (align === 'right' ? 1 : align === 'center' ? 0.5 : 0);
      totalWidth += width;
      return offset;
    });
    const visible = horizontal
      ? (mini || width >= side.minWidth) &&
        columnWidth >= side.minCell &&
        (mini
          ? fitsPlot(width - margin - totalWidth, height - header)
          : height - side.heightReserve >= rows.size * side.minRow)
      : width >= above.minWidth &&
        slotWidth >= above.minSlot &&
        lineHeight * columns.length < height * above.heightShare;
    return { visible, widths, offsets, slotWidth, totalWidth };
  };
  let layout: ReturnType<typeof measureLayout>;
  context.reserveLayout((plot) => {
    if (!plot) layout = measureLayout();
    else if (mini && horizontal && !fitsPlot(plot.width, plot.height)) layout.visible = false;
    return {
      insetTop: layout.visible ? (horizontal ? header : columns.length * lineHeight + 4) : 0,
      ...(horizontal
        ? {
            marginRight: layout.visible
              ? margin + layout.totalWidth
              : mini
                ? 0
                : side.collapsedMargin,
          }
        : {}),
    };
  });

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
      text: !fields[index]
        ? ''
        : horizontal || !title
          ? fields[index]
          : `${title}: ${fields[index]}`,
    }));
    const cellStyle = {
      ...style,
      textAlign: horizontal ? (columns[index].align ?? 'left') : 'center',
      wordWrapWidth: () =>
        horizontal ? layout.widths[index] - side.cellPadding : layout.slotWidth,
      visibility: (cell: { category?: string }) => {
        if (!layout.visible) return 'hidden';
        if (!mapping.series) return 'visible';
        const selector = cell.category === undefined ? {} : { [categoryField]: cell.category };
        return isVisible(selector as AnnotationData<Row>) ? 'visible' : 'hidden';
      },
      labelTransform: () =>
        horizontal
          ? `translate(${layout.offsets[index]}px, 0px)`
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
    if (!horizontal || !title) return [cellMark];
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
          labelTransform: () => `translate(${layout.offsets[index]}px, ${-header / 2 - 1}px)`,
        },
      },
    ];
  });

  return { marks };
};
