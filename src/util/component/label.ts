import type { Theme } from '@antv/g2';

const labelFractionDigits = 4;
const labelSignificantDigits = 4;
const labelMinimum = 10 ** -labelFractionDigits;
const compactMinimum = 10_000;
const compactLimit = 1e15;
const labelDecimal = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: labelFractionDigits,
  useGrouping: false,
});
const labelCompact = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumSignificantDigits: labelSignificantDigits,
  useGrouping: false,
});

function formatExponentialLabel(value: number): string {
  const [coefficient, exponent] = value.toExponential(labelSignificantDigits - 1).split('e');
  return `${Number(coefficient)}e${exponent}`;
}

export function formatDataLabelValue(value: unknown): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return String(value);
  if (value === 0) return '0';
  const magnitude = Math.abs(value);
  if (magnitude >= 1e21) return String(value);
  if (magnitude < labelMinimum) return formatExponentialLabel(value);
  if (magnitude >= compactMinimum) {
    const roundedMagnitude = Number(magnitude.toPrecision(labelSignificantDigits));
    return roundedMagnitude >= compactLimit
      ? formatExponentialLabel(value)
      : labelCompact.format(value);
  }
  return labelDecimal.format(value);
}

/** Label content and placement belong to the chart; paint comes from the native theme. */
export function getDataLabels(
  theme: Theme,
  {
    visible,
    defaultVisible = false,
    contrast,
    style,
    transform,
    formatter = formatDataLabelValue,
    ...content
  }: {
    visible?: boolean;
    defaultVisible?: boolean;
    contrast?: 'inside' | 'outside';
    style?: Record<string, unknown>;
    transform?: Record<string, unknown>[];
    text: unknown;
    position?: string;
    dx?: number;
    dy?: number;
    formatter?: string | ((value: unknown) => string);
  },
): Record<string, unknown>[] | undefined {
  if (visible === false) return [];
  if (visible !== true && !defaultVisible) return undefined;
  const paint = contrast === 'inside' ? theme.innerLabel : theme.label;
  const textColor = theme.label?.fill;
  const inverseColor = theme.innerLabel?.fill;
  const contrastTransform =
    contrast === 'inside' && textColor !== inverseColor
      ? [{ type: 'contrastReverse', palette: [textColor, inverseColor] }]
      : [];
  // Native overflowStroke chooses a contrasting outline when a label crosses its
  // mark's edge. Inside labels retain contrastReverse; explicit paint wins.
  const strokeTransform =
    paint?.stroke === undefined && style?.stroke === undefined ? [{ type: 'overflowStroke' }] : [];
  const transforms = [...contrastTransform, ...strokeTransform, ...(transform ?? [])];
  return [
    {
      ...content,
      formatter,
      ...(strokeTransform.length ? { lineWidth: 1.5, paintFirst: 'stroke' } : {}),
      ...(transforms.length ? { transform: transforms } : {}),
      ...style,
      ...paint,
    },
  ];
}
