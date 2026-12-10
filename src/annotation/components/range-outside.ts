import type { AnnotationComponent } from '../registry';
import type { G2AnnotationContext } from '../runtime';
import {
  axisPosition,
  axisRange,
  formatNumber,
  numericRows,
  selectRange,
  selectRows,
} from '../utils';
import { highlight } from './highlight';
import { path } from './path';
import { range, type BandSegment } from './range';

export const rangeOutside: AnnotationComponent<'rangeOutside', 'g2' | 'table'> = {
  g2: (annotations, { mapping, chartType }) =>
    annotations.flatMap((annotation) => {
      const rows = selectRows(mapping.data, annotation.data);
      const field = mapping.y;
      const referenceStyle = {
        style: { fill: annotation.style?.fill ?? annotation.style?.stroke },
      };
      let reference;
      let selected;
      if (annotation.range !== undefined) {
        if (annotation.lowerField !== undefined || annotation.upperField !== undefined)
          throw new Error(
            'Invalid annotation: rangeOutside accepts fixed bounds or bound fields, not both.',
          );
        selected = selectRange(rows, field, annotation.range, true);
        const options = {
          ...referenceStyle,
          data: axisRange<(typeof rows)[number]>(field, annotation.range),
        };
        reference =
          chartType === 'line'
            ? [
                ...range.createScaled(options, annotation.range),
                ...annotation.range.flatMap((value, i) =>
                  path.create({
                    data: axisPosition<(typeof rows)[number]>(field, value),
                    label:
                      annotation.label === ''
                        ? ''
                        : `${i === 0 ? 'Lower' : 'Upper'} bound: ${formatNumber(value)}`,
                    style: { lineDash: [4, 4], ...annotation.style },
                  }),
                ),
              ]
            : range.create(options);
      } else {
        if (chartType !== 'line')
          throw new Error('Invalid annotation: rangeOutside bound fields require a line chart.');
        const { segments, bounds, outside } = resolveBand(
          mapping,
          rows,
          annotation.lowerField,
          annotation.upperField,
        );
        reference = bounds
          ? range.createBand(
              { ...referenceStyle.style, fillOpacity: annotation.style?.fillOpacity },
              bounds,
              segments,
            )
          : [];
        selected = outside;
      }
      return [
        ...reference,
        ...selected.flatMap((row) =>
          highlight.create(
            {
              data: [row],
              label: annotation.label ?? `Outside range: ${row[field]}`,
              style: annotation.style,
            },
            chartType === 'line' ? 'observation' : true,
          ),
        ),
      ];
    }),
  table: (annotations, { data }) =>
    annotations.flatMap((annotation) => {
      const rows = selectRows(data, annotation.data.row);
      const field = annotation.data.field;
      return selectRange(rows, field, annotation.range, true).flatMap((row) =>
        highlight.create({
          data: [{ row, column: annotation.data.column }],
          label: annotation.label ?? `Outside range: ${row[field]}`,
          style: annotation.style,
        }),
      );
    }),
};

function resolveBand<T extends object>(
  mapping: G2AnnotationContext<T>['mapping'],
  rows: T[],
  lowerField: string,
  upperField: string,
) {
  for (const field of [lowerField, upperField]) {
    if (typeof field !== 'string' || !field.trim())
      throw new Error('Invalid annotation: rangeOutside needs both lowerField and upperField.');
    if (mapping.data.length && !mapping.data.some((row) => Object.hasOwn(row, field)))
      throw new Error(`Invalid annotation: unknown rangeOutside bound field ${field}.`);
  }

  const pairs = new Map<T, [number, number]>();
  const candidates = new Set(rows);
  const runs = new Map<unknown, BandSegment<T>>();
  const segments: BandSegment<T>[] = [];
  let min = Infinity;
  let max = -Infinity;
  for (const row of mapping.data) {
    const group = mapping.series && row[mapping.series];
    if (!candidates.has(row)) {
      runs.delete(group);
      continue;
    }
    const x = row[mapping.x];
    const lower = row[lowerField as keyof T];
    const upper = row[upperField as keyof T];
    if (
      typeof lower !== 'number' ||
      !Number.isFinite(lower) ||
      typeof upper !== 'number' ||
      !Number.isFinite(upper) ||
      lower > upper ||
      (typeof x !== 'string' && (typeof x !== 'number' || !Number.isFinite(x)))
    ) {
      // A missing or invalid pair breaks only its own series; never bridge the gap.
      runs.delete(group);
      continue;
    }
    pairs.set(row, [lower, upper]);
    min = Math.min(min, lower);
    max = Math.max(max, upper);
    let run = runs.get(group);
    if (!run) {
      run = { anchor: row, points: [] };
      runs.set(group, run);
      segments.push(run);
    }
    run.points.push([x, lower, upper]);
  }
  const outside = numericRows(rows, mapping.y).flatMap(({ row, value }) => {
    const pair = pairs.get(row);
    return pair && (value < pair[0] || value > pair[1]) ? [row] : [];
  });
  const bounds: [number, number] | undefined = pairs.size ? [min, max] : undefined;
  return { segments: segments.filter(({ points }) => points.length > 1), bounds, outside };
}
