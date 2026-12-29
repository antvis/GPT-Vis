import { SDK_AVAILABILITY } from '../sdk-availability';
import {
  annotationsOption,
  appearanceOptions,
  axisTitles,
  titleOptions,
  tooltipOption,
} from './chart-options';

type Cell = { row: string; column: string; value: number; label?: string };
type Options = { axisXTitle: string; axisYTitle: string; label?: false };

function matrix(
  rows: string[],
  columns: string[],
  values: (number | null)[][],
  label?: (value: number) => string,
): Cell[] {
  return values.flatMap((valuesInRow, i) =>
    valuesInRow.flatMap((value, j) =>
      value === null
        ? []
        : [{ row: rows[i], column: columns[j], value, ...(label && { label: label(value) }) }],
    ),
  );
}

function example(title: string, data: Cell[], options: Options) {
  return {
    title,
    sdkCapabilities: ['heatmap'] as const,
    description: title,
    json: { type: 'heatmap' as const, ...options, data },
    dsl: [
      'vis heatmap',
      ...Object.entries(options).map(([key, value]) => `${key} ${JSON.stringify(value)}`),
      'data',
      ...data.map(({ row, column, value, label }) =>
        [
          `  - row ${JSON.stringify(row)}`,
          `    column ${JSON.stringify(column)}`,
          `    value ${value}`,
          ...(label === undefined ? [] : [`    label ${JSON.stringify(label)}`]),
        ].join('\n'),
      ),
    ].join('\n'),
  };
}

// Independent, illustrative data for each pattern rather than copies of upstream demos.
const ridership = example(
  'Transit ridership by city and year (million trips)',
  matrix(
    ['Harbor City', 'Lake City', 'Hill City', 'River City', 'Bay City', 'Valley City'],
    Array.from({ length: 11 }, (_, i) => String(2014 + i)),
    [
      [76, 79, 82, 85, 88, 93, 36, 44, 67, 80, 91],
      [32, 35, 39, 41, 45, 49, 20, 27, 38, 46, 53],
      [18, 21, 23, 24, 28, 30, 16, 20, 25, 30, 34],
      [50, 53, 57, 62, 67, 72, 28, 35, 48, 57, 62],
      [96, 98, 102, 105, 108, 112, 46, 58, 76, 90, 99],
      [24, 26, 27, 29, 34, 37, 20, 26, 33, 39, 43],
    ],
  ),
  { axisXTitle: 'Year', axisYTitle: 'City' },
);

const calendar = example(
  'Contribution calendar',
  matrix(
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    Array.from({ length: 8 }, (_, i) => `W${i + 1}`),
    [
      [1, 4, 2, 6, 9, 3, 5, 2],
      [2, 6, 1, 8, 12, 4, 7, 3],
      [0, 3, 4, 5, 7, 6, 11, 2],
      [4, 2, null, 9, 10, 4, 8, 6],
      [1, 5, null, 3, 8, 2, 6, 1],
      [0, 1, 0, 0, 3, 0, 2, 0],
      [0, 0, 1, 2, 1, 0, 0, 0],
    ],
  ),
  { axisXTitle: 'Week', axisYTitle: 'Day of week' },
);

const ticketClasses = ['Account', 'Billing', 'Delivery', 'Other'];
const confusion = example(
  'Ticket classification confusion matrix',
  matrix(ticketClasses, ticketClasses, [
    [84, 5, 0, 2],
    [7, 96, 1, 3],
    [0, 4, 72, 11],
    [6, 3, 9, 63],
  ]),
  { axisXTitle: 'Predicted class', axisYTitle: 'Actual class' },
);

const metrics = ['Traffic', 'Orders', 'Revenue', 'Returns'];
const correlation = example(
  'Store metrics correlation matrix',
  matrix(
    metrics,
    metrics,
    [
      [1, 0.7, 0.62, -0.22],
      [0.7, 1, 0.82, -0.31],
      [0.62, 0.82, 1, -0.48],
      [-0.22, -0.31, -0.48, 1],
    ],
    (value) => `${value.toFixed(2)}\nn = 180`,
  ),
  { axisXTitle: 'Metric', axisYTitle: 'Metric' },
);

const sensorGrid = example(
  'Greenhouse temperature sensor grid (Celsius)',
  matrix(
    ['A', 'B', 'C', 'D', 'E', 'F'],
    Array.from({ length: 10 }, (_, i) => String(i + 1)),
    [
      [18, 18, 19, 20, 21, 22, 23, 23, 22, 21],
      [18, 19, 20, 21, 23, 25, 27, 28, 27, 24],
      [19, 20, 21, 22, 24, 27, 30, 32, 30, 26],
      [21, 23, 24, 24, 25, 27, 31, 33, 31, 27],
      [22, 24, 26, 25, 24, 26, 28, 29, 28, 25],
      [21, 23, 24, 24, 23, 23, 24, 25, 25, 23],
    ],
  ),
  { axisXTitle: 'Sensor column', axisYTitle: 'Sensor row', label: false },
);

const description =
  'A heatmap uses color to show a number for each row and column combination. These examples use illustrative data.';

export const heatmapData = {
  id: 'heatmap',
  name: 'Heatmap',
  galleryDsl: ridership.dsl,
  galleryJson: ridership.json,
  description,
  knowledge: {
    introduction: description,
    useCases: [
      'Compare groups over time or spot clusters in a calendar.',
      'Compare actual and predicted classes, or inspect correlations between metrics.',
      'Locate hot and cold spots across a fixed sensor grid.',
    ],
    config: [
      {
        name: 'Configuration Options',
        config: [
          {
            property: 'type',
            type: 'required',
            valueType: 'string',
            description: 'Value must be "heatmap".',
            sdkAvailability: SDK_AVAILABILITY.heatmap,
          },
          {
            property: 'data',
            type: 'required',
            valueType: 'Object[]',
            description: 'One record per row and column combination.',
          },
          {
            property: 'data.row',
            type: 'required',
            valueType: 'string',
            description: 'Row category, ordered by first appearance from top to bottom.',
          },
          {
            property: 'data.column',
            type: 'required',
            valueType: 'string',
            description: 'Column category, ordered by first appearance from left to right.',
          },
          {
            property: 'data.value',
            type: 'required',
            valueType: 'number | null',
            description:
              'Numeric color value. Keep real zeros; omit missing cells or use null in JSON.',
          },
          {
            property: 'data.label',
            type: 'optional',
            valueType: 'string',
            description: 'Cell text only. The tooltip shows the numeric value.',
          },
          {
            property: 'label',
            type: 'optional',
            valueType: 'boolean | { format: string }',
            description: 'Set to false to hide cell labels, or use the shared label options.',
          },
          ...titleOptions,
          ...axisTitles,
          tooltipOption,
          annotationsOption,
          ...appearanceOptions,
        ],
      },
    ],
  },
  examples: [ridership, calendar, confusion, correlation, sensorGrid],
};
