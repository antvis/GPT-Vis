import type { Theme } from '@antv/g2';
import { format } from '@antv/vendor/d3-format';

const formatDecimalLabel = format('.4~r');
const formatSILabel = format('.4~s');

export function formatDataLabelValue(value: unknown): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return String(value);
  return Math.abs(value) < 1 ? formatDecimalLabel(value) : formatSILabel(value);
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
