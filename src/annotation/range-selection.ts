import { highlight } from './components/highlight';
import { path } from './components/path';
import { isOrderedRange, range } from './components/range';
import type { AnnotationComponent, RendererAnnotation } from './registry';
import type { G2AnnotationContext, TableContext } from './runtime';
import { axisPosition, axisRange, formatNumber, numericRows, selectRows } from './utils';

type RangeType = 'rangeInside' | 'rangeOutside';
type RangeAnnotation<T extends object, R extends 'g2' | 'table'> = Extract<
  RendererAnnotation<T, R>,
  { type: RangeType }
>;
type RangePredicate = (value: number, bounds: [lower: number, upper: number]) => boolean;

export function createRangeSelection(
  matches: RangePredicate,
  defaultLabel: (value: unknown) => string,
) {
  return {
    g2: <T extends object>(
      annotations: RangeAnnotation<T, 'g2'>[],
      { mapping, chartType }: Pick<G2AnnotationContext<T>, 'mapping' | 'chartType'>,
    ): RendererAnnotation<T, 'g2'>[] =>
      annotations.flatMap((annotation) => {
        const { type, label, style } = annotation;
        const rows = selectRows(mapping.data, annotation.data);
        const field = mapping.y;
        const referenceStyle = {
          style: { fill: style?.fill ?? style?.stroke },
        };
        let reference;
        let selected;
        if (annotation.range !== undefined) {
          if (annotation.lowerField !== undefined || annotation.upperField !== undefined)
            throw new Error(
              `Invalid annotation: ${type} accepts fixed bounds or bound fields, not both.`,
            );
          selected = selectRange(rows, field, annotation.range, matches);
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
                        label === ''
                          ? ''
                          : `${i === 0 ? 'Lower' : 'Upper'} bound: ${formatNumber(value)}`,
                      style: { lineDash: [4, 4], ...style },
                    }),
                  ),
                ]
              : range.create(options);
        } else {
          if (chartType !== 'line')
            throw new Error(`Invalid annotation: ${type} bound fields require a line chart.`);
          const { lowerField, upperField } = annotation;
          const band = range.createBand(mapping, rows, {
            lowerField,
            upperField,
            style: { ...referenceStyle.style, fillOpacity: style?.fillOpacity },
          });
          reference = band.reference;
          selected = numericRows(rows, field).flatMap(({ row, value }) => {
            const pair = band.pairs.get(row);
            return pair && matches(value, pair) ? [row] : [];
          });
        }
        return [
          ...reference,
          ...selected.flatMap((row) =>
            highlight.create(
              {
                data: [row],
                label: label ?? defaultLabel(row[field]),
                style,
              },
              chartType === 'line' ? 'observation' : true,
            ),
          ),
        ];
      }),
    table: <T extends object>(
      annotations: RangeAnnotation<T, 'table'>[],
      { data }: Pick<TableContext<T>, 'data'>,
    ): RendererAnnotation<T, 'table'>[] =>
      annotations.flatMap((annotation) => {
        const rows = selectRows(data, annotation.data.row);
        const field = annotation.data.field;
        return selectRange(rows, field, annotation.range, matches).flatMap((row) =>
          highlight.create({
            data: [{ row, column: annotation.data.column }],
            label: annotation.label ?? defaultLabel(row[field]),
            style: annotation.style,
          }),
        );
      }),
  } satisfies AnnotationComponent<RangeType>;
}

function selectRange<T extends object>(
  rows: T[],
  field: keyof T & string,
  bounds: [number, number],
  matches: RangePredicate,
) {
  if (!isOrderedRange(bounds))
    throw new Error('Invalid annotation: range needs two finite, ordered bounds.');
  return numericRows(rows, field).flatMap(({ row, value }) =>
    matches(value, bounds) ? [row] : [],
  );
}
