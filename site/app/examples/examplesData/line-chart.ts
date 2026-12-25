import type { Annotation } from '../../../../src';
import { compactTrendExample, compactTrendOptions } from './compact-trends';
import { lineTypePreview, seriesLineTypeOptions } from './line-style';

const dailyRequests = [40, 62, 53, 79, 65, 71].map((value, index) => ({
  time: index + 1,
  value,
}));
type LineRow = (typeof dailyRequests)[number] & { group?: string };

function lineAnnotationExample(
  title: string,
  annotations: Annotation<LineRow>[],
  data: LineRow[] = dailyRequests,
) {
  return { title, description: title, dsl: undefined, json: { type: 'line', data, annotations } };
}

export const lineChartData = {
  id: 'line-chart',
  name: 'Line Chart',
  galleryDsl:
    'vis line\ndata\n  - time 2015\n    value 0.87\n  - time 2016\n    value 0.99\n  - time 2017\n    value 0.91\n  - time 2018\n    value 0.83\n  - time 2019\n    value 0.98\n  - time 2020\n    value 1.02\n  - time 2021\n    value 0.85\n  - time 2022\n    value 0.89\n  - time 2023\n    value 1.17\n  - time 2024\n    value 1.29\ntitle "Temperature Anomaly Trend"\naxisXTitle Year\naxisYTitle "Anomaly (°C)"',
  galleryJson: {
    type: 'line',
    data: [
      { time: 2015, value: 0.87 },
      { time: 2016, value: 0.99 },
      { time: 2017, value: 0.91 },
      { time: 2018, value: 0.83 },
      { time: 2019, value: 0.98 },
      { time: 2020, value: 1.02 },
      { time: 2021, value: 0.85 },
      { time: 2022, value: 0.89 },
      { time: 2023, value: 1.17 },
      { time: 2024, value: 1.29 },
    ],
    title: 'Temperature Anomaly Trend',
    axisXTitle: 'Year',
    axisYTitle: 'Anomaly (°C)',
  },
  description:
    'A line chart is a statistical chart composed of points and lines in a Cartesian coordinate system, commonly used to represent changes in values over continuous time intervals or ordered categories. In a line chart, the x-axis is typically used for continuous time intervals or ordered categories, while the y-axis is used for quantitative data — negative values are plotted below the x-axis. Lines connect adjacent data points. Line charts are used to analyze trends of things changing over time or ordered categories. Data-wise, a line chart requires a continuous time field or a categorical field and at least one continuous data field.',
  knowledge: {
    introduction:
      'A line chart is a statistical chart composed of points and lines in a Cartesian coordinate system, commonly used to represent changes in values over continuous time intervals or ordered categories. In a line chart, the x-axis is typically used for continuous time intervals or ordered categories, while the y-axis is used for quantitative data — negative values are plotted below the x-axis. Lines connect adjacent data points. Line charts are used to analyze trends of things changing over time or ordered categories. Data-wise, a line chart requires a continuous time field or a categorical field and at least one continuous data field.',
    useCases: [
      'Changes in the same variable over time or ordered categories, such as the trend of Apple computer sales as a proportion of Apple profit from 2000 to 2016',
    ],
    config: [
      {
        name: 'Configuration Options',
        config: [
          {
            property: 'type',
            type: 'required',
            valueType: 'string',
            description: 'Value must be "line".',
          },
          {
            property: 'data',
            type: 'required',
            valueType: 'Object[]',
            description: 'Chart data.',
          },
          {
            property: 'data.time',
            type: 'required',
            valueType: 'string | number',
            description: 'Time series name.',
          },
          {
            property: 'data.value',
            type: 'required',
            valueType: 'number',
            description: 'Data value.',
          },
          ...compactTrendOptions,
          {
            property: 'data.group',
            type: 'optional',
            valueType: 'string',
            description: 'Group name.',
          },
          {
            property: 'title',
            type: 'optional',
            valueType: 'string',
            description: 'Chart title.',
          },
          {
            property: 'axisXTitle',
            type: 'optional',
            valueType: 'string',
            description: 'X-axis title.',
          },
          {
            property: 'axisYTitle',
            type: 'optional',
            valueType: 'string',
            description: 'Y-axis title.',
          },
          {
            property: 'theme',
            type: 'optional',
            valueType: 'BuiltinThemeName | ThemeSpec',
            description:
              'Built-in theme name or custom theme object; default is "default". See Documentation → Custom Themes.',
          },
          {
            property: 'style',
            type: 'optional',
            valueType: 'Object',
            description: 'Chart style.',
          },
          {
            property: 'style.backgroundColor',
            type: 'optional',
            valueType: 'string',
            description: 'Must be a valid color value.',
          },
          {
            property: 'style.palette',
            type: 'optional',
            valueType: 'string[]',
            description: 'Must be an array of valid color values.',
          },
          ...seriesLineTypeOptions,
          {
            property: 'style.mark.line.lineWidth',
            type: 'optional',
            valueType: 'number',
            description: 'Value must be greater than 0.',
          },
        ],
      },
    ],
  },
  examples: [
    {
      title: 'Single-series trend',
      description: 'Single-series trend',
      json: {
        type: 'line',
        data: [
          { time: 2015, value: 0.87 },
          { time: 2016, value: 0.99 },
          { time: 2017, value: 0.91 },
          { time: 2018, value: 0.83 },
          { time: 2019, value: 0.98 },
          { time: 2020, value: 1.02 },
          { time: 2021, value: 0.85 },
          { time: 2022, value: 0.89 },
          { time: 2023, value: 1.17 },
          { time: 2024, value: 1.29 },
        ],
        title: 'Temperature Anomaly Trend',
        axisXTitle: 'Year',
        axisYTitle: 'Anomaly (°C)',
      },
      dsl: 'vis line\ndata\n  - time 2015\n    value 0.87\n  - time 2016\n    value 0.99\n  - time 2017\n    value 0.91\n  - time 2018\n    value 0.83\n  - time 2019\n    value 0.98\n  - time 2020\n    value 1.02\n  - time 2021\n    value 0.85\n  - time 2022\n    value 0.89\n  - time 2023\n    value 1.17\n  - time 2024\n    value 1.29\ntitle "Temperature Anomaly Trend"\naxisXTitle Year\naxisYTitle "Anomaly (°C)"',
    },
    compactTrendExample('Conversion rate in a metric card', 'line', 'metric'),
    compactTrendExample('Static trend in a table cell', 'line', 'static'),
    {
      title: 'Compare multiple series',
      description: 'Compare multiple series',
      json: {
        type: 'line',
        data: [
          { time: 'Jan', value: 2, group: 'Beijing' },
          { time: 'Feb', value: 5, group: 'Beijing' },
          { time: 'Mar', value: 12, group: 'Beijing' },
          { time: 'Apr', value: 20, group: 'Beijing' },
          { time: 'May', value: 26, group: 'Beijing' },
          { time: 'Jun', value: 30, group: 'Beijing' },
          { time: 'Jul', value: 31, group: 'Beijing' },
          { time: 'Aug', value: 30, group: 'Beijing' },
          { time: 'Sep', value: 25, group: 'Beijing' },
          { time: 'Oct', value: 18, group: 'Beijing' },
          { time: 'Nov', value: 9, group: 'Beijing' },
          { time: 'Dec', value: 3, group: 'Beijing' },
          { time: 'Jan', value: 8, group: 'Shanghai' },
          { time: 'Feb', value: 9, group: 'Shanghai' },
          { time: 'Mar', value: 13, group: 'Shanghai' },
          { time: 'Apr', value: 18, group: 'Shanghai' },
          { time: 'May', value: 23, group: 'Shanghai' },
          { time: 'Jun', value: 27, group: 'Shanghai' },
          { time: 'Jul', value: 32, group: 'Shanghai' },
          { time: 'Aug', value: 32, group: 'Shanghai' },
          { time: 'Sep', value: 27, group: 'Shanghai' },
          { time: 'Oct', value: 22, group: 'Shanghai' },
          { time: 'Nov', value: 16, group: 'Shanghai' },
          { time: 'Dec', value: 10, group: 'Shanghai' },
          { time: 'Jan', value: 15, group: 'Guangzhou' },
          { time: 'Feb', value: 16, group: 'Guangzhou' },
          { time: 'Mar', value: 19, group: 'Guangzhou' },
          { time: 'Apr', value: 23, group: 'Guangzhou' },
          { time: 'May', value: 27, group: 'Guangzhou' },
          { time: 'Jun', value: 29, group: 'Guangzhou' },
          { time: 'Jul', value: 30, group: 'Guangzhou' },
          { time: 'Aug', value: 30, group: 'Guangzhou' },
          { time: 'Sep', value: 28, group: 'Guangzhou' },
          { time: 'Oct', value: 25, group: 'Guangzhou' },
          { time: 'Nov', value: 21, group: 'Guangzhou' },
          { time: 'Dec', value: 17, group: 'Guangzhou' },
          { time: 'Jan', value: -4, group: 'Harbin' },
          { time: 'Feb', value: 0, group: 'Harbin' },
          { time: 'Mar', value: 8, group: 'Harbin' },
          { time: 'Apr', value: 16, group: 'Harbin' },
          { time: 'May', value: 22, group: 'Harbin' },
          { time: 'Jun', value: 27, group: 'Harbin' },
          { time: 'Jul', value: 29, group: 'Harbin' },
          { time: 'Aug', value: 27, group: 'Harbin' },
          { time: 'Sep', value: 20, group: 'Harbin' },
          { time: 'Oct', value: 11, group: 'Harbin' },
          { time: 'Nov', value: 1, group: 'Harbin' },
          { time: 'Dec', value: -6, group: 'Harbin' },
        ],
        title: 'Monthly Average Temperature Comparison of Four Cities',
        axisXTitle: 'Month',
        axisYTitle: 'Temperature (°C)',
      },
      dsl: 'vis line\ndata\n  - time Jan\n    value 2\n    group Beijing\n  - time Feb\n    value 5\n    group Beijing\n  - time Mar\n    value 12\n    group Beijing\n  - time Apr\n    value 20\n    group Beijing\n  - time May\n    value 26\n    group Beijing\n  - time Jun\n    value 30\n    group Beijing\n  - time Jul\n    value 31\n    group Beijing\n  - time Aug\n    value 30\n    group Beijing\n  - time Sep\n    value 25\n    group Beijing\n  - time Oct\n    value 18\n    group Beijing\n  - time Nov\n    value 9\n    group Beijing\n  - time Dec\n    value 3\n    group Beijing\n  - time Jan\n    value 8\n    group Shanghai\n  - time Feb\n    value 9\n    group Shanghai\n  - time Mar\n    value 13\n    group Shanghai\n  - time Apr\n    value 18\n    group Shanghai\n  - time May\n    value 23\n    group Shanghai\n  - time Jun\n    value 27\n    group Shanghai\n  - time Jul\n    value 32\n    group Shanghai\n  - time Aug\n    value 32\n    group Shanghai\n  - time Sep\n    value 27\n    group Shanghai\n  - time Oct\n    value 22\n    group Shanghai\n  - time Nov\n    value 16\n    group Shanghai\n  - time Dec\n    value 10\n    group Shanghai\n  - time Jan\n    value 15\n    group Guangzhou\n  - time Feb\n    value 16\n    group Guangzhou\n  - time Mar\n    value 19\n    group Guangzhou\n  - time Apr\n    value 23\n    group Guangzhou\n  - time May\n    value 27\n    group Guangzhou\n  - time Jun\n    value 29\n    group Guangzhou\n  - time Jul\n    value 30\n    group Guangzhou\n  - time Aug\n    value 30\n    group Guangzhou\n  - time Sep\n    value 28\n    group Guangzhou\n  - time Oct\n    value 25\n    group Guangzhou\n  - time Nov\n    value 21\n    group Guangzhou\n  - time Dec\n    value 17\n    group Guangzhou\n  - time Jan\n    value -4\n    group Harbin\n  - time Feb\n    value 0\n    group Harbin\n  - time Mar\n    value 8\n    group Harbin\n  - time Apr\n    value 16\n    group Harbin\n  - time May\n    value 22\n    group Harbin\n  - time Jun\n    value 27\n    group Harbin\n  - time Jul\n    value 29\n    group Harbin\n  - time Aug\n    value 27\n    group Harbin\n  - time Sep\n    value 20\n    group Harbin\n  - time Oct\n    value 11\n    group Harbin\n  - time Nov\n    value 1\n    group Harbin\n  - time Dec\n    value -6\n    group Harbin\ntitle "Monthly Average Temperature Comparison of Four Cities"\naxisXTitle Month\naxisYTitle "Temperature (°C)"',
    },
    {
      title: 'Shared crosshair and dense axes',
      description: 'Shared crosshair and dense axes',
      json: {
        type: 'line',
        data: [
          { time: '2026-01', value: 42.8, group: 'Organic' },
          { time: '2026-02', value: 45.6, group: 'Organic' },
          { time: '2026-03', value: 48.1, group: 'Organic' },
          { time: '2026-04', value: 51.4, group: 'Organic' },
          { time: '2026-05', value: 54.2, group: 'Organic' },
          { time: '2026-06', value: 58.7, group: 'Organic' },
          { time: '2026-07', value: 61.5, group: 'Organic' },
          { time: '2026-08', value: 64.9, group: 'Organic' },
          { time: '2026-09', value: 68.3, group: 'Organic' },
          { time: '2026-10', value: 72.1, group: 'Organic' },
          { time: '2026-11', value: 75.8, group: 'Organic' },
          { time: '2026-12', value: 79.4, group: 'Organic' },
          { time: '2026-01', value: 31.2, group: 'Paid' },
          { time: '2026-02', value: 34.5, group: 'Paid' },
          { time: '2026-03', value: 39.8, group: 'Paid' },
          { time: '2026-04', value: 43.1, group: 'Paid' },
          { time: '2026-05', value: 47.6, group: 'Paid' },
          { time: '2026-06', value: 52.3, group: 'Paid' },
          { time: '2026-07', value: 49.7, group: 'Paid' },
          { time: '2026-08', value: 55.4, group: 'Paid' },
          { time: '2026-09', value: 59.2, group: 'Paid' },
          { time: '2026-10', value: 63.8, group: 'Paid' },
          { time: '2026-11', value: 67.1, group: 'Paid' },
          { time: '2026-12', value: 70.6, group: 'Paid' },
        ],
        title: 'Monthly Traffic by Channel',
        axisXTitle: 'Month',
        axisYTitle: 'Visits (10K)',
      },
      dsl: 'vis line\ndata\n  - time 2026-01\n    value 42.8\n    group Organic\n  - time 2026-02\n    value 45.6\n    group Organic\n  - time 2026-03\n    value 48.1\n    group Organic\n  - time 2026-04\n    value 51.4\n    group Organic\n  - time 2026-05\n    value 54.2\n    group Organic\n  - time 2026-06\n    value 58.7\n    group Organic\n  - time 2026-07\n    value 61.5\n    group Organic\n  - time 2026-08\n    value 64.9\n    group Organic\n  - time 2026-09\n    value 68.3\n    group Organic\n  - time 2026-10\n    value 72.1\n    group Organic\n  - time 2026-11\n    value 75.8\n    group Organic\n  - time 2026-12\n    value 79.4\n    group Organic\n  - time 2026-01\n    value 31.2\n    group Paid\n  - time 2026-02\n    value 34.5\n    group Paid\n  - time 2026-03\n    value 39.8\n    group Paid\n  - time 2026-04\n    value 43.1\n    group Paid\n  - time 2026-05\n    value 47.6\n    group Paid\n  - time 2026-06\n    value 52.3\n    group Paid\n  - time 2026-07\n    value 49.7\n    group Paid\n  - time 2026-08\n    value 55.4\n    group Paid\n  - time 2026-09\n    value 59.2\n    group Paid\n  - time 2026-10\n    value 63.8\n    group Paid\n  - time 2026-11\n    value 67.1\n    group Paid\n  - time 2026-12\n    value 70.6\n    group Paid\ntitle "Monthly Traffic by Channel"\naxisXTitle Month\naxisYTitle "Visits (10K)"',
    },
    {
      title: 'Dashed prior window',
      description: 'Compare daily values and two rolling means on the same dates.',
      ...lineTypePreview,
      json: {
        type: 'line',
        axisYTitle: 'Active users',
        data: [
          [1001, 995.7, 968.6],
          [1079, 1010.9, 970.3],
          [1069, 1026, 973.6],
          [1059, 1038.7, 970.7],
          [1049, 1041.3, 977.1],
          [1110, 1054, 985.1],
          [1100, 1066.7, 994.7],
        ].flatMap(([daily, recent, prior], i) => {
          const time = `11/${17 + i}`;
          return [
            { time, group: 'Daily value', value: daily },
            { time, group: 'Latest 7-day mean', value: recent },
            { time, group: 'Prior 7-day mean', value: prior },
          ];
        }),
        style: {
          series: { 'Prior 7-day mean': { line: { type: 'dashed' } } },
          palette: ['#8898AC', '#225BA7', '#84652F'],
        },
      },
    },
    {
      title: 'Solid, dashed and dotted lines',
      description:
        'Actuals are solid, forecasts are dashed, and the target inherits the dotted default.',
      ...lineTypePreview,
      json: {
        type: 'line',
        data: [12, 16, 13, 19, 21, 18, 23].flatMap((value, index) => {
          const time = `Day ${index + 1}`;
          return [
            { time, group: 'Actual', value },
            { time, group: 'Forecast', value: 9 + index },
            { time, group: 'Target', value: 26 },
          ];
        }),
        style: {
          mark: { line: { type: 'dotted' } },
          series: { Actual: { line: { type: 'solid' } }, Forecast: { line: { type: 'dashed' } } },
        },
      },
    },
    {
      ...lineAnnotationExample('Point guides to both axes', [
        { type: 'point', data: { time: 4 }, dropTo: ['x', 'y'], pulse: false },
      ]),
      sdkCapabilities: ['pointDropTo'] as const,
    },
    {
      ...lineAnnotationExample('Changing reference band without point selection', [
        {
          type: 'range',
          range: [
            [1, 26, 49],
            [2, 32, 58],
            [3, 34, 70],
            [5, 48, 77],
            [6, 54, 92],
          ],
        },
      ]),
      sdkCapabilities: ['bandRanges'] as const,
    },
    lineAnnotationExample(
      'Emphasize two points and a separate series',
      [
        {
          type: 'highlight',
          data: [
            { time: 2, group: 'Actual' },
            { time: 4, group: 'Actual' },
          ],
        },
        { type: 'group', data: { group: 'Budget' } },
      ],
      dailyRequests.flatMap((row, index) => [
        { ...row, group: 'Actual' },
        { ...row, value: 32 + index * 6, group: 'Budget' },
      ]),
    ),
    lineAnnotationExample('Keep valid targets when an anchor is missing', [
      { type: 'highlight', data: [{ time: 3 }, { time: 9 }] },
      { type: 'point', data: [{ time: 5 }, { time: 9 }], pulse: false },
      { type: 'connector', data: [{ time: 3 }, { time: 9 }], label: 'Comparison' },
    ]),
  ],
};
