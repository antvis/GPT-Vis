import type { G2Context, Theme } from '@antv/g2';
import { rgb } from '@antv/vendor/d3-color';
import type { DataLabelConfig } from '../../types';
import type { CompactMode } from '../compact';
import { resolveChartLocale } from '../locale';
import { formatCompactNumber, getPercentFormatter, resolveNumberFormatter } from '../number-format';
import { CHART_FONT_FAMILY, getChartVisualTokens } from '../tokens';

const LIGHT_LABEL = '#FFFFFF';
const DARK_LABEL = '#333333';
const MIN_LABEL_CONTRAST = 4.5;

const lightLabelLuminance = luminance(rgb(LIGHT_LABEL));
const darkLabelLuminance = luminance(rgb(DARK_LABEL));

type View = NonNullable<G2Context['views']>[number];
type Label = Parameters<View['labelTransform']>[0][number];
type Point = [number, number];
type Box = { left: number; top: number; right: number; bottom: number };
type InkBounds = (label: Label) => Box | undefined;
type LabelStyle = Record<string, unknown>;
type IntervalLayout = {
  type: 'bar' | 'column' | 'waterfall';
  grouped?: boolean;
};
type BasicLayout = IntervalLayout | { type: 'heatmap' | 'venn' | 'scatter' };
type LabelLayout = BasicLayout | { type: 'pie'; count: number } | { type: 'funnel' };
type LabelRules = {
  defaultVisible: boolean;
  position: 'inside' | 'outside';
  inkBounds?: InkBounds;
  transforms?: Record<string, unknown>[];
  formatter?: (value: unknown, datum: Record<string, unknown>, index: number) => string;
  style?: LabelStyle;
  formatTextValue?: (value: number) => string;
};
type LabelOptions = {
  label?: DataLabelConfig;
  locale?: string;
  hasExplicitLabelFill?: boolean;
};
type MarkLabelOptions = LabelLayout &
  LabelOptions &
  ({ text: unknown } | { buildText: (formatValue: (value: number) => string) => unknown });
type LiquidLabelOptions = {
  type: 'liquid';
  label?: DataLabelConfig;
  percent: number;
};
type PieLabelOptions = {
  type: 'pie';
  count: number;
  total: number;
  panel?: HTMLElement;
  label?: DataLabelConfig;
};
type CategoryValue = { category: string; value: number };
type FunnelLabelOptions = {
  type: 'funnel';
  data: readonly CategoryValue[];
  inverted: boolean;
  conversionRateLabel?: string;
  label?: DataLabelConfig;
  hasExplicitLabelFill: boolean;
  locale?: string;
};
type MarkLabels = Record<string, unknown>[] | undefined;
type LiquidLabel = { contentText: string };
type HistogramLabelOptions = {
  type: 'histogram';
  zeroCount: number;
  locale?: string;
};

type SingleMarkOptions = { compact?: CompactMode } & (
  | PieLabelOptions
  | (LabelOptions &
      (
        | (IntervalLayout & { text: string })
        | { type: 'heatmap' }
        | { type: 'venn' }
        | { type: 'scatter' }
        | { type: 'bullet'; transposed: boolean }
      ))
);

export function getLabels(
  theme: Theme,
  options: HistogramLabelOptions,
): ReturnType<typeof getZeroLabels>;
export function getLabels(
  theme: Theme,
  options: FunnelLabelOptions,
): ReturnType<typeof getFunnelLabels>;
export function getLabels(theme: Theme, options: LiquidLabelOptions): LiquidLabel;
export function getLabels(theme: Theme, options: SingleMarkOptions): MarkLabels;
export function getLabels(
  theme: Theme,
  options: SingleMarkOptions | LiquidLabelOptions | FunnelLabelOptions | HistogramLabelOptions,
) {
  if (options.type === 'liquid') return getLiquidLabel(options);
  if (options.type === 'funnel') return getFunnelLabels(theme, options);
  if (options.type === 'histogram') return getZeroLabels(options);
  if (options.compact?.enabled && options.label === undefined) return [];
  if (options.type === 'bullet') {
    return getMarkLabels(theme, {
      ...options,
      type: options.transposed ? 'bar' : 'column',
      buildText: (format) => (row: { order: number; value: number }) =>
        row.order === 0 ? format(row.value) : '',
    });
  }
  if (options.type === 'heatmap') {
    return getMarkLabels(theme, {
      ...options,
      buildText: (format) => (cell: { label?: string; value: number }) =>
        cell.label ?? format(cell.value),
    });
  }
  if (options.type === 'scatter') {
    return getMarkLabels(theme, {
      ...options,
      buildText: (format) => (row: { label?: unknown; x: number; y: string | number }) => {
        if (typeof row.label === 'string') return row.label;
        if (typeof row.label === 'number' && Number.isFinite(row.label)) return format(row.label);
        return format(typeof row.y === 'string' ? row.x : row.y);
      },
    });
  }
  if (options.type === 'venn') {
    return getMarkLabels(theme, { ...options, text: (row: { label?: string }) => row.label || '' });
  }
  if (options.type === 'pie') {
    const { count, total, panel, label } = options;
    return getMarkLabels(theme, {
      type: 'pie',
      count,
      label,
      buildText:
        (format) =>
        ({ category, value }: CategoryValue) => {
          const share = format(total ? value / total : 0);
          // On narrow panels the legend already identifies each slice.
          return panel && panel.clientWidth < 380 ? share : `${category}: ${share}`;
        },
    });
  }

  return getMarkLabels(theme, options);
}

function getMarkLabels(theme: Theme, options: MarkLabelOptions): MarkLabels {
  const { label, hasExplicitLabelFill } = options;
  if (label === false) return [];
  const rules = getLabelRules(options, options.locale);
  const { style } = rules;
  if (!label && !rules.defaultVisible) return undefined;

  const formatLabel = resolveLabelFormatter(label);
  const compact = (value: unknown) => formatCompactNumber(value, options.locale);
  const content =
    'buildText' in options
      ? { text: options.buildText(formatLabel ?? rules.formatTextValue ?? compact) }
      : { text: options.text, formatter: formatLabel ?? rules.formatter ?? compact };
  const inside = rules.position === 'inside';
  const paint = inside ? theme.innerLabel : theme.label;
  const autoStroke =
    paint?.stroke === undefined &&
    style?.stroke === undefined &&
    (paint?.lineWidth ?? style?.lineWidth) !== 0;
  const transforms = rules.transforms ?? [];
  if (inside) {
    const autoContrast = !hasExplicitLabelFill && style?.fill === undefined;
    if (autoContrast || autoStroke) {
      transforms.push({
        type: styleInsideLabel({
          autoContrast,
          autoStroke,
          background: theme.view?.viewFill,
          fallbackFill: paint?.fill,
          inkBounds: rules.inkBounds,
        }),
      });
    }
  } else if (autoStroke) {
    transforms.unshift({ type: 'overflowStroke' });
  }

  return [
    {
      ...content,
      position: rules.position,
      ...(autoStroke ? { lineWidth: 2, paintFirst: 'stroke' } : {}),
      ...(transforms.length ? { transform: transforms } : {}),
      ...style,
      ...paint,
    },
  ];
}

function getLabelRules(layout: LabelLayout, locale?: string): LabelRules {
  switch (layout.type) {
    case 'bar':
    case 'column':
      return getIntervalLabelRules(layout);
    case 'waterfall':
      return {
        ...getIntervalLabelRules(layout),
        style: { fontSize: 10, fontWeight: 600 },
        formatter: (value, datum, index) => formatWaterfallLabel(value, datum, index, locale),
      };
    case 'pie':
      return getPieLabelRules(layout.count);
    case 'heatmap':
      return {
        defaultVisible: true,
        position: 'inside',
        style: { pointerEvents: 'none' },
        transforms: [{ type: 'overflowHide' }],
      };
    case 'funnel':
      return {
        defaultVisible: true,
        position: 'inside',
        style: { fontFamily: CHART_FONT_FAMILY, fontSize: 12, fontWeight: 500, lineHeight: 17 },
      };
    case 'venn':
      return {
        defaultVisible: true,
        position: 'inside',
        style: { fillOpacity: 0.85, fontSize: 10 },
      };
    case 'scatter':
      return {
        defaultVisible: false,
        position: 'outside',
        style: {
          position: 'top',
          textAlign: 'center',
          textBaseline: 'bottom',
          style: { transform: 'translate(0px, -3px)' },
        },
        transforms: [{ type: 'exceedAdjust' }, { type: 'overlapHide' }],
      };
  }
}

function getPieLabelRules(count: number): LabelRules {
  return {
    defaultVisible: count <= 8,
    position: 'outside',
    formatTextValue: getPercentFormatter({ type: 'pie' }),
    style: { annotationNativePercentage: true },
    transforms: [{ type: 'exceedAdjust', offsetX: 4, offsetY: 4 }, { type: 'overlapHide' }],
  };
}

function getFunnelLabels(theme: Theme, options: FunnelLabelOptions) {
  const { data, inverted, conversionRateLabel, locale, label, hasExplicitLabelFill } = options;
  const tokens = getChartVisualTokens(typeof theme.type === 'string' ? theme.type : 'default');
  const chinese = resolveChartLocale(locale) === 'zh-CN';
  const stageTitle = conversionRateLabel ?? (chinese ? '转化率' : 'Conversion Rate');
  const overallTitle = conversionRateLabel ?? (chinese ? '整体转化率' : 'Overall conversion');
  const conversion = getPercentFormatter({ type: 'funnel' });
  const metric = (name: string, from: CategoryValue, to: CategoryValue) =>
    `${name}${chinese ? '：' : ': '}${conversion(from.value, to.value)}`;
  const primary = getMarkLabels(theme, {
    type: 'funnel',
    locale,
    label,
    hasExplicitLabelFill,
    buildText:
      (format) =>
      ({ category, value }: CategoryValue) =>
        `${category}\n${Number.isFinite(value) ? format(value) : '\u2014'}`,
  });
  const position = inverted ? 'bottom-right' : 'top-right';
  const rate = {
    textBaseline: 'middle',
    fill: tokens.textPrimary,
    style: { fontFamily: CHART_FONT_FAMILY, fontSize: 11, fontWeight: 500 },
  };
  return {
    stages: [
      ...(primary ?? []),
      {
        text: (_d: CategoryValue, index: number, items: CategoryValue[]) =>
          (inverted ? index < items.length - 1 : index > 0) ? '\u2014\u2014\u2014' : '',
        position,
        fill: tokens.textSecondary,
        fillOpacity: 0.72,
        dx: 8,
        dy: inverted ? 6 : -6,
        style: { fontFamily: CHART_FONT_FAMILY, fontSize: 8, fontWeight: 400, letterSpacing: -2 },
      },
      {
        ...rate,
        text: (_d: CategoryValue, index: number, items: CategoryValue[]) => {
          const start = inverted ? index : index - 1;
          const from = items[start];
          const to = items[start + 1];
          return from && to ? metric(stageTitle, from, to) : '';
        },
        position,
        textAlign: 'left',
        dx: 26,
      },
    ],
    connector:
      data.length > 1
        ? [
            {
              ...rate,
              text: metric(overallTitle, data[0], data[data.length - 1]),
              position: 'left',
              textAlign: 'start',
              dx: 8,
            },
          ]
        : [],
  };
}

function getLiquidLabel({ label, percent }: LiquidLabelOptions): LiquidLabel {
  if (label === false) return { contentText: '' };
  const formatter = resolveLabelFormatter(label) ?? getPercentFormatter({ type: 'liquid' });
  return { contentText: formatter(percent) };
}

const ZERO_LABEL_INSET = 24;

function getZeroLabels({ zeroCount, locale }: HistogramLabelOptions) {
  const prefix = resolveChartLocale(locale) === 'zh-CN' ? '零值：' : 'Zeros: ';
  return {
    insetTop: ZERO_LABEL_INSET,
    labels: [
      {
        text: () => prefix + formatCompactNumber(zeroCount, locale),
        position: 'right',
        fontWeight: 600,
        pointerEvents: 'none',
        transform: [{ type: layoutZeroLabel }],
      },
    ],
  };
}

function zeroLabelPosition(cap: Box, width: number, height: number, plot: Box, bins: Box[]) {
  const clearance = 3;
  const [x, y] = center(cap);
  const right = { left: cap.right + clearance, top: y - height / 2 };
  const left = { left: cap.left - clearance - width, top: right.top };
  const [first, second] = plot.right - x >= x - plot.left ? [right, left] : [left, right];
  const clampedX = Math.max(
    plot.left + clearance,
    Math.min(x - width / 2, plot.right - clearance - width),
  );
  const above = { left: clampedX, top: cap.top - clearance - height };
  const fits = ({ left, top }: { left: number; top: number }) =>
    left >= plot.left + clearance &&
    top >= plot.top &&
    left + width <= plot.right - clearance &&
    top + height <= plot.bottom - clearance &&
    bins.every(
      (bin) =>
        left + width + clearance <= bin.left ||
        left >= bin.right + clearance ||
        top + height + clearance <= bin.top ||
        top >= bin.bottom + clearance,
    );

  return (
    [first, second, above].find(fits) ?? {
      left: clampedX,
      top: plot.top - (ZERO_LABEL_INSET + height) / 2,
    }
  );
}

function layoutZeroLabel(): View['labelTransform'] {
  return (labels, { layout }) => {
    const {
      x = 0,
      y = 0,
      marginLeft = 0,
      marginTop = 0,
      paddingLeft = 0,
      paddingTop = 0,
      innerWidth = 0,
      innerHeight = 0,
      insetTop = 0,
    } = layout;
    const plotLeft = x + marginLeft + paddingLeft;
    const plotTop = y + marginTop + paddingTop;
    const plot = {
      left: plotLeft,
      top: plotTop + insetTop,
      right: plotLeft + innerWidth,
      bottom: plotTop + innerHeight,
    };
    for (const label of labels) {
      const cap = label.attr('dependentElement') as Label | undefined;
      const view = cap?.parentNode?.parentNode;
      const text = label.getElementById('text');
      if (!cap || !view || !text) continue;
      // Use painted rects so auto bins, explicit edges, and resize share the same layout.
      const bins = (view.querySelectorAll('.element') as (Label & { markType?: string })[])
        .filter((element) => element.markType === 'rect')
        .map((element) => bounds(element.getBounds()));
      const ink = bounds(text.getBounds());
      const { left, top } = zeroLabelPosition(
        bounds(cap.getBounds()),
        ink.right - ink.left,
        ink.bottom - ink.top,
        plot,
        bins,
      );
      label.attr({
        x: Number(label.style.x) + (left - ink.left),
        y: Number(label.style.y) + (top - ink.top),
      });
    }
    return labels;
  };
}

function formatWaterfallLabel(
  value: unknown,
  datum: Record<string, unknown>,
  index: number,
  locale?: string,
) {
  const text = formatCompactNumber(value, locale);
  const isIncrease =
    index > 0 &&
    !datum.isTotal &&
    !datum.isIntermediateTotal &&
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value > 0;
  return isIncrease ? `+${text}` : text;
}

function resolveLabelFormatter(label?: DataLabelConfig) {
  return resolveNumberFormatter(typeof label === 'object' ? label?.format : undefined);
}

function containsLabel(label: Box, mark: Box) {
  const epsilon = 0.01;
  return (
    label.left >= mark.left - epsilon &&
    label.right <= mark.right + epsilon &&
    label.top >= mark.top - epsilon &&
    label.bottom <= mark.bottom + epsilon
  );
}

function getMarkCoverage(label: Box, mark: Box) {
  const area = (label.right - label.left) * (label.bottom - label.top);
  if (area <= 0) return 0;
  const width = Math.max(0, Math.min(label.right, mark.right) - Math.max(label.left, mark.left));
  const height = Math.max(0, Math.min(label.bottom, mark.bottom) - Math.max(label.top, mark.top));
  return (width * height) / area;
}

function bounds({ min, max }: ReturnType<Label['getBounds']>): Box {
  return { left: min[0], top: min[1], right: max[0], bottom: max[1] };
}

function solidColor(fill: unknown) {
  if (typeof fill !== 'string') return undefined;
  const color = rgb(fill);
  return color.opacity > 0 && [color.r, color.g, color.b].every(Number.isFinite)
    ? color
    : undefined;
}

function styleInsideLabel({
  autoContrast,
  autoStroke,
  background,
  fallbackFill,
  inkBounds,
}: {
  autoContrast: boolean;
  autoStroke: boolean;
  background: unknown;
  fallbackFill: unknown;
  inkBounds?: InkBounds;
}) {
  const canvasFill = solidColor(background);
  const canvasLuminance = canvasFill && luminance(canvasFill);
  return (): View['labelTransform'] => (labels) => {
    for (const label of labels) {
      const text = label.getElementById('text');
      const mark = label.attr('dependentElement') as Label | undefined;
      if (!text || !mark) continue;
      const textBox = inkBounds?.(label) ?? bounds(text.getBounds());
      const markBox = bounds(mark.getBounds());
      const markFill = mark.attr('fill');
      const contained = containsLabel(textBox, markBox);
      const outline = autoStroke && !contained && solidColor(markFill);
      if (autoContrast) {
        const opacity = outline
          ? 1
          : Number(mark.attr('opacity') ?? 1) * Number(mark.attr('fillOpacity') ?? 1);
        const surface = getMarkSurface(markFill, opacity, canvasFill);
        const surfaceLuminance = surface && luminance(surface);
        // An outline touches the glyphs even where the label extends onto the canvas.
        const fill =
          outline && surfaceLuminance !== undefined
            ? contrastingFill(surfaceLuminance, true)
            : (chooseInsideLabelFill(
                contained ? 1 : getMarkCoverage(textBox, markBox),
                surfaceLuminance,
                canvasLuminance,
              ) ?? fallbackFill);
        if (fill !== undefined) label.attr('fill', fill);
      }
      if (autoStroke) {
        label.attr('stroke', outline ? markFill : 'none');
      }
    }
    return labels;
  };
}

function getMarkSurface(fill: unknown, opacity: number, background?: ReturnType<typeof rgb>) {
  if (typeof fill !== 'string') return undefined;
  const color = rgb(fill);
  const alpha = Math.min(1, Math.max(0, color.opacity * opacity));
  if (alpha === 0) return background;
  if (!Number.isFinite(alpha) || ![color.r, color.g, color.b].every(Number.isFinite)) return;
  if (alpha === 1 || !background) return color;
  return rgb(
    color.r * alpha + background.r * (1 - alpha),
    color.g * alpha + background.g * (1 - alpha),
    color.b * alpha + background.b * (1 - alpha),
  );
}

function luminance({ r, g, b }: ReturnType<typeof rgb>) {
  const linear = (channel: number) => {
    const value = Math.min(255, Math.max(0, channel)) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function contrastRatio(text: number, surface: number) {
  return (Math.max(text, surface) + 0.05) / (Math.min(text, surface) + 0.05);
}

function contrastingFill(surface: number, allowBlackFallback = false) {
  const light = contrastRatio(lightLabelLuminance, surface);
  const dark = contrastRatio(darkLabelLuminance, surface);
  if (light >= dark) return LIGHT_LABEL;
  return allowBlackFallback && dark < MIN_LABEL_CONTRAST ? '#000000' : DARK_LABEL;
}

function chooseInsideLabelFill(
  coverage: number,
  markLuminance: number | undefined,
  canvasLuminance: number | undefined,
) {
  if (coverage === 0 && canvasLuminance !== undefined) return contrastingFill(canvasLuminance);
  if (markLuminance === undefined) return undefined;
  if (coverage === 1) return contrastingFill(markLuminance, true);
  if (canvasLuminance === undefined) return contrastingFill(markLuminance);

  const sharedContrast = (text: number) =>
    Math.min(contrastRatio(text, markLuminance), contrastRatio(text, canvasLuminance));
  const light = sharedContrast(lightLabelLuminance);
  const dark = sharedContrast(darkLabelLuminance);
  if (Math.max(light, dark) >= MIN_LABEL_CONTRAST) return light >= dark ? LIGHT_LABEL : DARK_LABEL;
  return contrastingFill(coverage >= 0.5 ? markLuminance : canvasLuminance);
}

function getIntervalLabelRules(layout: IntervalLayout): LabelRules {
  const inkBoxes = new WeakMap<Label, Box>();
  return {
    defaultVisible: true,
    position: 'inside',
    inkBounds: (label) => inkBoxes.get(label),
    transforms: [{ type: createIntervalLayout(layout, inkBoxes) }, { type: 'overlapHide' }],
  };
}

function createIntervalLayout({ type, grouped }: IntervalLayout, inkBoxes: WeakMap<Label, Box>) {
  let meter: CanvasRenderingContext2D | null | undefined;
  const field = type === 'waterfall' ? '__value__' : 'value';
  return (): View['labelTransform'] => (labels) => {
    meter ??=
      typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
    let min = Infinity;
    let max = -Infinity;
    const values = new Map<Label, number>();
    for (const label of labels) {
      inkBoxes.delete(label);
      const mark = label.attr('dependentElement') as Label | undefined;
      if (!mark || !label.getElementById('text')) continue;
      const value = label.attr('datum')?.[field];
      if (Number.isFinite(value)) {
        values.set(label, value);
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
      const box = bounds(mark.getLocalBounds());
      const configuredFont = Number(label.attr('fontSize') ?? 12);
      const font = Number.isFinite(configuredFont) ? configuredFont : 12;
      const band = type === 'bar' ? box.bottom - box.top : box.right - box.left;
      label.attr({
        textAlign: 'center',
        textBaseline: 'middle',
        fontSize: grouped && band < font ? Math.min(font, 11) : font,
      });
      const measured = measureLabelGlyphs(label, meter);
      const [markX, markY] = center(box);
      const [inkX, inkY] = measured ? center(measured) : [0, 0];
      label.attr({ x: markX - inkX, y: markY - inkY });
      if (measured) {
        const [left, top] = label.getPosition();
        inkBoxes.set(label, translate(measured, left, top));
      }
    }
    // G2 keeps the first label in a collision. Prioritize raw extrema without
    // changing the mark order or interpreting rounded, formatted text.
    const extrema: Label[] = [];
    const rest: Label[] = [];
    for (const label of labels) {
      const value = values.get(label);
      (value === min || value === max ? extrema : rest).push(label);
    }
    return extrema.concat(rest);
  };
}

function measureLabelGlyphs(
  label: Label,
  meter: CanvasRenderingContext2D | null | undefined,
): Box | undefined {
  const text = label.getElementById('text');
  if (!text || !meter) return;
  const { fontSize, fontFamily, fontStyle, fontWeight } = text.parsedStyle;
  meter.font = `${fontStyle ?? 'normal'} ${fontWeight ?? 'normal'} ${fontSize}px ${fontFamily ?? 'sans-serif'}`;
  meter.textAlign = 'center';
  meter.textBaseline = 'middle';
  const {
    actualBoundingBoxLeft,
    actualBoundingBoxRight,
    actualBoundingBoxAscent,
    actualBoundingBoxDescent,
  } = meter.measureText(String(label.attr('text')));
  if (
    [
      actualBoundingBoxLeft,
      actualBoundingBoxRight,
      actualBoundingBoxAscent,
      actualBoundingBoxDescent,
    ].every(Number.isFinite)
  ) {
    return {
      left: -actualBoundingBoxLeft,
      right: actualBoundingBoxRight,
      top: -actualBoundingBoxAscent,
      bottom: actualBoundingBoxDescent,
    };
  }
}

function center(box: Box): Point {
  return [(box.left + box.right) / 2, (box.top + box.bottom) / 2];
}

function translate(box: Box, x: number, y: number): Box {
  return { left: box.left + x, right: box.right + x, top: box.top + y, bottom: box.bottom + y };
}
