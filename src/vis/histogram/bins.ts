import type { BinX } from '@antv/g2';
import { bisector } from '@antv/vendor/d3-array';

export interface HistogramBins {
  step: number;
  boundary?: number;
}

type Bin = { x: number; x1: number; count: number };

function decimalParts(value: number) {
  const [mantissa, exponent = '0'] = String(value).split('e');
  const [whole, fraction = ''] = mantissa.split('.');
  return { digits: whole + fraction, exponent: Number(exponent) - fraction.length };
}

function decimalPlaces(value: number) {
  return Math.max(0, -decimalParts(value).exponent);
}

export function constantBin(samples: number[]): Bin[] | undefined {
  const [value] = samples;
  if (value === undefined || !samples.every((sample) => sample === value)) return;
  // Automatic binning has no width to infer when all observations are equal.
  const halfWidth = value === 0 ? 0.5 : Math.max(Math.abs(value) / 20, Number.MIN_VALUE);
  return [
    {
      x: Math.max(-Number.MAX_VALUE, value - halfWidth),
      x1: Math.min(Number.MAX_VALUE, value + halfWidth),
      count: samples.length,
    },
  ];
}

export function fixedBins(samples: number[], options: HistogramBins): Bin[] {
  const { step, boundary = 0 } = options;
  if (!Number.isFinite(step) || step <= 0)
    throw new Error('Histogram bin.step must be a positive finite number.');
  if (!Number.isFinite(boundary))
    throw new Error('Histogram bin.boundary must be a finite number.');

  // Use a decimal integer grid when representable, so e.g. 0.3 sits on the
  // boundary for step 0.1 rather than falling into the previous bin.
  const factor = 10 ** Math.max(decimalPlaces(step), decimalPlaces(boundary));
  const units = Math.round(step * factor);
  const origin = Math.round(boundary * factor);
  const decimal = Number.isSafeInteger(units) && Number.isSafeInteger(origin);
  const offset = decimal ? (origin % units) / factor : boundary % step;
  const edge = (index: number) => {
    const position = (origin % units) + index * units;
    if (decimal && Number.isSafeInteger(position) && Number.isSafeInteger(index * units))
      return position / factor + 0;
    return offset + index * step + 0;
  };

  // Store only occupied bins, even if the observations are far apart.
  const bins = new Map<number, Bin>();
  for (const sample of samples) {
    let index = Math.floor((sample - offset) / step);
    if (sample < edge(index)) index--;
    else if (sample >= edge(index + 1)) index++;
    const x = edge(index);
    const x1 = edge(index + 1);
    if (
      !Number.isSafeInteger(index) ||
      !Number.isSafeInteger(index + 1) ||
      !Number.isFinite(x) ||
      !Number.isFinite(x1) ||
      !(x <= sample && sample < x1)
    ) {
      throw new Error('Histogram bin.step cannot represent distinct finite edges for the data.');
    }
    const bin = bins.get(index);
    if (bin) bin.count++;
    else bins.set(index, { x, x1, count: 1 });
  }
  return [...bins.values()].sort((a, b) => a.x - b.x);
}

const bisectBin = bisector((threshold: number, [left, right]: [number, number]) => {
  const delta = threshold - (left / 2 + right / 2);
  const error = Math.max(
    Number.MIN_VALUE,
    Number.EPSILON * Math.max(Math.abs(left), Math.abs(right), Math.abs(threshold)),
  );
  if (!Number.isFinite(error) || Math.abs(delta) > error) return delta;

  // Compare decimal edges near a tie without rounding distinct thresholds together.
  const parts = [threshold, left, right].map(decimalParts);
  const commonExponent = Math.min(...parts.map(({ exponent }) => exponent));
  const [cut, start, end] = parts.map(
    ({ digits, exponent }) => BigInt(digits) * 10n ** BigInt(exponent - commonExponent),
  );
  const difference = 2n * cut - start - end;
  return difference === 0n ? 0 : difference < 0n ? -1 : 1;
}).right;

export function binColors(thresholds: number[], palette: string[]) {
  if (
    !Array.isArray(thresholds) ||
    !thresholds.length ||
    Array.from(thresholds).some(
      (value, i) => !Number.isFinite(value) || (i > 0 && value <= thresholds[i - 1]),
    )
  ) {
    throw new Error(
      'Histogram binColor.thresholds must be nonempty, finite and strictly increasing.',
    );
  }
  const domain = [
    `< ${thresholds[0]}`,
    ...thresholds.slice(1).map((value, i) => `[${thresholds[i]}, ${value})`),
    `>= ${thresholds.at(-1)}`,
  ];
  if (palette.length < domain.length)
    throw new Error(`Histogram binColor requires at least ${domain.length} palette colors.`);

  // Replace only the color channel after binning; raw observations never group by color.
  const transform = (): ReturnType<typeof BinX> => (index, mark) => {
    const { x, x1 } = mark.encode as { x: { value: number[] }; x1: { value: number[] } };
    const value: string[] = [];
    for (const i of index) {
      value[i] = domain[bisectBin(thresholds, [x.value[i], x1.value[i]])];
    }
    return [index, { ...mark, encode: { ...mark.encode, color: { type: 'column', value } } }];
  };
  return { domain, range: palette.slice(0, domain.length), transform };
}
