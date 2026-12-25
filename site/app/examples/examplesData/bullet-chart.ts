import type { BulletConfig } from '../../../../src';
import { SDK_AVAILABILITY } from '../sdk-availability';

const resolution = {
  type: 'bullet',
  axisYTitle: 'First-contact resolution (%)',
  data: [
    { category: 'Billing', measures: [82], targets: [85], ranges: [60, 80, 100] },
    { category: 'Accounts', measures: [92], targets: [90], ranges: [60, 80, 100] },
    { category: 'Delivery', measures: [68], targets: [80], ranges: [60, 80, 100] },
  ],
} satisfies BulletConfig;

export const bulletWithGaps = {
  ...resolution,
  data: resolution.data.map((row) => ({ ...row, gap: row.measures[0] - row.targets[0] })),
  annotations: [{ type: 'sideColumns', columns: [{ field: 'gap', title: 'Gap (pp)' }] }],
} satisfies BulletConfig;

const multiple = {
  type: 'bullet',
  axisYTitle: 'Orders',
  data: [
    { category: 'North', measures: [72, 88], targets: [80, 110] },
    { category: 'South', measures: [91, 76], targets: [85, 105] },
    { category: 'East', measures: [64, 83], targets: [75, 95] },
    { category: 'West', measures: [86, 69], targets: [80, 100] },
  ],
} satisfies BulletConfig;

const vertical = {
  type: 'bullet',
  orientation: 'vertical',
  axisYTitle: 'On-time delivery',
  axisYFormat: '.0%',
  label: { format: '.0%' },
  tooltip: { format: '.0%' },
  data: [
    { category: 'Jan', measures: [0.78], targets: [0.85] },
    { category: 'Feb', measures: [0.84], targets: [0.88] },
    { category: 'Mar', measures: [0.94], targets: [0.9] },
    { category: 'Apr', measures: [0.89], targets: [0.92] },
  ],
} satisfies BulletConfig;

const compact = {
  type: 'bullet',
  compact: true,
  axisXLabel: true,
  legend: true,
  measureName: '2025',
  targetName: '2024',
  data: [
    { category: 'Jan', measures: [820], targets: [740] },
    { category: 'Feb', measures: [760], targets: [810] },
    { category: 'Mar', measures: [940], targets: [880] },
    { category: 'Apr', measures: [890], targets: [920] },
    { category: 'May', measures: [1050], targets: [910] },
    { category: 'Jun', measures: [1120], targets: [980] },
    { category: 'Jul', measures: [930], targets: [1020] },
    { category: 'Aug', measures: [980], targets: [940] },
    { category: 'Sep', measures: [1160], targets: [1050] },
    { category: 'Oct', measures: [1240], targets: [1090] },
    { category: 'Nov', measures: [1510], targets: [1280] },
    { category: 'Dec', measures: [1430], targets: [1460] },
  ],
} satisfies BulletConfig;

const january = compact.data[0];
const metric = {
  type: 'bullet',
  compact: true,
  measureName: compact.measureName,
  targetName: compact.targetName,
  data: [january],
} satisfies BulletConfig;

const description =
  'A bullet chart compares actual values with targets and performance bands for each category.';

export const bulletChartData = {
  id: 'bullet-chart',
  name: 'Bullet Chart',
  galleryDsl: undefined,
  galleryJson: resolution,
  description,
  knowledge: {
    introduction: description,
    useCases: [
      'Check which teams met their individual targets.',
      'Compare two periods against a baseline and a stretch goal on the same scale.',
    ],
    config: [
      {
        name: 'Configuration Options',
        config: [
          {
            property: 'type',
            type: 'required',
            valueType: 'string',
            description: 'Value must be "bullet".',
            sdkAvailability: SDK_AVAILABILITY.bullet,
          },
          {
            property: 'data',
            type: 'required',
            valueType: 'Object[]',
            description: 'One row per category. Supply at least one measure, target, or range.',
          },
          {
            property: 'data.category',
            type: 'required',
            valueType: 'string',
            description: 'Unique category name. Duplicate valid rows hide that category.',
          },
          {
            property: 'data.measures',
            type: 'optional',
            valueType: 'number[]',
            description:
              'Actual values drawn from zero. The first is on top and labeled by default.',
          },
          {
            property: 'data.targets',
            type: 'optional',
            valueType: 'number[]',
            description: 'One tick per target. Use an array even for a single target.',
          },
          {
            property: 'data.ranges',
            type: 'optional',
            valueType: 'number[]',
            description:
              'Strictly increasing band boundaries, not widths. A positive first boundary starts the bands at zero. Omit for a neutral track.',
          },
          {
            property: 'orientation',
            type: 'optional',
            valueType: "'horizontal' | 'vertical'",
            description: 'Horizontal by default. Vertical places categories along the bottom.',
          },
          {
            property: 'compact',
            type: 'optional',
            valueType: 'boolean',
            description: 'Select compact defaults. Override individual options at the chart level.',
            sdkAvailability: SDK_AVAILABILITY.compactBullet,
          },
          {
            property: 'axisXLabel',
            type: 'optional',
            valueType: 'boolean',
            description:
              'Category names in either orientation. On by default, off in compact mode.',
            sdkAvailability: SDK_AVAILABILITY.compactBullet,
          },
          {
            property: 'axisYLabel',
            type: 'optional',
            valueType: 'boolean',
            description:
              'Value axis labels in either orientation. On by default, off in compact mode.',
            sdkAvailability: SDK_AVAILABILITY.compactBullet,
          },
          {
            property: 'legend',
            type: 'optional',
            valueType: 'boolean',
            description: 'Show the series legend. Hidden by default in compact mode.',
            sdkAvailability: SDK_AVAILABILITY.compactBullet,
          },
          {
            property: 'measureName',
            type: 'optional',
            valueType: 'string',
            description: 'Name for the bars in the legend and tooltip.',
            sdkAvailability: SDK_AVAILABILITY.compactBullet,
          },
          {
            property: 'targetName',
            type: 'optional',
            valueType: 'string',
            description: 'Name for the target ticks in the legend and tooltip.',
            sdkAvailability: SDK_AVAILABILITY.compactBullet,
          },
          {
            property: 'label',
            type: 'optional',
            valueType: 'boolean | { format: string }',
            description:
              'Values on bars. On by default, off in compact mode. Set true or provide a D3 format to show them.',
          },
          {
            property: 'axisXTitle',
            type: 'optional',
            valueType: 'string',
            description: 'Category axis title, regardless of orientation.',
          },
          {
            property: 'axisYTitle',
            type: 'optional',
            valueType: 'string',
            description: 'Value axis title, regardless of orientation.',
          },
          {
            property: 'axisYFormat',
            type: 'optional',
            valueType: 'string',
            description: 'D3 format for value axis ticks.',
          },
          {
            property: 'tooltip',
            type: 'optional',
            valueType: 'boolean | { format: string }',
            description:
              'Set to false to hide the tooltip or use a D3 number format. Ranges appear only when a row has no measures or targets.',
            sdkAvailability: SDK_AVAILABILITY.compactBullet,
          },
          {
            property: 'title',
            type: 'optional',
            valueType: 'string',
            description: 'Chart title.',
          },
          {
            property: 'subtitle',
            type: 'optional',
            valueType: 'string',
            description: 'Subtitle shown with the chart title.',
          },
          {
            property: 'theme',
            type: 'optional',
            valueType: 'BuiltinThemeName | ThemeSpec',
            description: 'Built-in theme name or custom theme object.',
          },
          {
            property: 'style',
            type: 'optional',
            valueType: 'ThemeStyle',
            description: 'Chart style.',
          },
        ],
      },
    ],
  },
  examples: [
    { title: 'Resolution rates against team targets and performance bands', json: resolution },
    { title: 'Gap to target in percentage points', json: bulletWithGaps },
    { title: 'Orders this month and last month against two targets', json: multiple },
    { title: 'Vertical bullets with percentage labels', json: vertical },
    { title: 'Compact bullets comparing monthly orders year over year', json: compact },
    {
      title: 'January orders in a metric card',
      json: metric,
      scene: {
        id: 'compact-metric',
        type: 'metric',
        layout: 'inline',
        label: 'Orders',
        period: `${metric.measureName}-01`,
        value: String(january.measures[0]),
        change: (january.measures[0] / january.targets[0] - 1) * 100,
        comparison: 'vs. last January',
      } as const,
    },
  ].map((example) => ({
    ...example,
    sdkCapabilities:
      'compact' in example.json ? (['bullet', 'compactBullet'] as const) : (['bullet'] as const),
    dsl: undefined,
  })),
};
