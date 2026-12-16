import { SDK_AVAILABILITY } from '../sdk-availability';

const latencyBinWidth = 20;
// Bin counts read from AVA's distribution-pattern example, not the original request log.
const latencyBinCounts = [
  11, 74, 184, 109, 19, 0, 9, 14, 48, 58, 64, 42, 24, 15, 5, 0, 0, 1, 3, 2, 1, 2, 4, 3, 2, 2, 0, 3,
  4, 1, 0,
];
const latencySamples = [
  ...Array<number>(96).fill(0),
  ...latencyBinCounts.flatMap((count, bin) =>
    Array.from({ length: count }, (_, i) =>
      Number((latencyBinWidth * (bin + (i + 0.5) / count)).toFixed(2)),
    ),
  ),
];

function latencyPercentile(p: number) {
  const rank = p * (latencySamples.length - 1);
  const lower = Math.floor(rank);
  return (
    latencySamples[lower] + (rank - lower) * (latencySamples[lower + 1] - latencySamples[lower])
  );
}

const latencyThresholds = [100, 300];
const latencyPalette = ['#4e88c7', '#c45293', '#168c79'];
const latencyReferences = [
  { label: 'P50', value: latencyPercentile(0.5) },
  {
    label: 'Mean',
    value: latencySamples.reduce((sum, value) => sum + value, 0) / latencySamples.length,
  },
  { label: 'P90', value: latencyPercentile(0.9) },
  { label: 'P99', value: latencyPercentile(0.99) },
].map(({ label, value }) => ({ type: 'thresholdX', threshold: Number(value.toFixed(2)), label }));

const latencyExample = {
  title: 'Request latency distribution',
  sdkCapabilities: [
    'histogramBin',
    'histogramBinColor',
    'histogramSeparateZero',
    'histogramAnnotations',
  ] as const,
  description:
    '800 sample requests with 96 zero values and a bimodal distribution with a long tail.',
  json: {
    type: 'histogram',
    data: latencySamples,
    axisXTitle: 'Latency (ms)',
    axisYTitle: 'Requests',
    bin: { mode: 'fixedWidth', width: latencyBinWidth },
    binColor: { thresholds: latencyThresholds },
    style: { palette: latencyPalette },
    separateZero: true,
    annotations: latencyReferences,
  },
  dsl: undefined,
};

export const histogramData = {
  id: 'histogram',
  name: 'Histogram',
  galleryDsl:
    'vis histogram\ndata\n  - 68\n  - 72\n  - 85\n  - 56\n  - 91\n  - 74\n  - 63\n  - 88\n  - 79\n  - 67\n  - 82\n  - 95\n  - 58\n  - 76\n  - 84\n  - 71\n  - 93\n  - 65\n  - 78\n  - 87\n  - 52\n  - 73\n  - 81\n  - 69\n  - 90\n  - 62\n  - 75\n  - 86\n  - 59\n  - 77\n  - 83\n  - 70\n  - 94\n  - 66\n  - 80\n  - 89\n  - 55\n  - 72\n  - 85\n  - 64\n  - 92\n  - 68\n  - 76\n  - 83\n  - 57\n  - 88\n  - 74\n  - 81\n  - 67\n  - 95\n  - 61\n  - 79\n  - 86\n  - 53\n  - 91\n  - 70\n  - 78\n  - 84\n  - 63\n  - 87\n  - 75\n  - 82\n  - 69\n  - 93\n  - 58\n  - 73\n  - 80\n  - 66\n  - 89\n  - 54\n  - 77\n  - 85\n  - 62\n  - 90\n  - 71\n  - 79\n  - 83\n  - 65\n  - 94\n  - 60\n  - 76\n  - 88\n  - 56\n  - 92\n  - 68\n  - 81\n  - 74\n  - 86\n  - 64\n  - 78\n  - 84\n  - 72\n  - 87\n  - 59\n  - 75\n  - 82\n  - 67\n  - 91\n  - 55\n  - 80\n  - 85\n  - 63\n  - 89\n  - 70\n  - 77\n  - 83\n  - 66\n  - 93\n  - 61\n  - 79\n  - 88\n  - 57\n  - 90\n  - 73\n  - 82\n  - 68\n  - 86\n  - 54\n  - 76\n  - 84\n  - 62\n  - 95\n  - 69\n  - 78\n  - 81\n  - 65\n  - 87\n  - 58\n  - 74\n  - 83\n  - 71\n  - 92\n  - 60\n  - 80\n  - 85\n  - 67\n  - 89\n  - 53\n  - 77\n  - 82\n  - 64\n  - 91\n  - 72\n  - 79\n  - 86\n  - 56\n  - 94\n  - 68\n  - 75\n  - 83\n  - 63\n  - 88\n  - 70\n  - 81\n  - 85\n  - 59\n  - 90\n  - 66\n  - 78\n  - 84\n  - 74\n  - 87\n  - 55\n  - 76\n  - 82\n  - 62\n  - 93\n  - 69\n  - 80\n  - 86\n  - 65\n  - 89\n  - 51\n  - 73\n  - 83\n  - 71\n  - 92\n  - 60\n  - 79\n  - 85\n  - 67\n  - 88\n  - 57\n  - 77\n  - 81\n  - 64\n  - 91\n  - 72\n  - 78\n  - 84\n  - 68\n  - 86\n  - 54\n  - 75\n  - 82\n  - 63\n  - 90\n  - 70\n  - 80\n  - 87\n  - 59\n  - 94\n  - 66\n  - 76\n  - 83\n  - 61\n  - 89\n  - 52\n  - 74\n  - 85\n  - 67\n  - 93\n  - 58\n  - 79\n  - 81\n  - 65\n  - 88\n  - 73\n  - 78\n  - 84\n  - 69\n  - 91\n  - 55\n  - 82\n  - 86\n  - 62\n  - 77\n  - 71\n  - 80\n  - 83\n  - 64\n  - 90\n  - 68\n  - 76\n  - 85\n  - 56\n  - 87\n  - 72\n  - 79\n  - 82\n  - 63\n  - 95\nbin\n  mode targetCount\n  count 10\ntitle "Exam Score Distribution"\naxisXTitle Score\naxisYTitle Count',
  galleryJson: {
    type: 'histogram',
    data: [
      68, 72, 85, 56, 91, 74, 63, 88, 79, 67, 82, 95, 58, 76, 84, 71, 93, 65, 78, 87, 52, 73, 81,
      69, 90, 62, 75, 86, 59, 77, 83, 70, 94, 66, 80, 89, 55, 72, 85, 64, 92, 68, 76, 83, 57, 88,
      74, 81, 67, 95, 61, 79, 86, 53, 91, 70, 78, 84, 63, 87, 75, 82, 69, 93, 58, 73, 80, 66, 89,
      54, 77, 85, 62, 90, 71, 79, 83, 65, 94, 60, 76, 88, 56, 92, 68, 81, 74, 86, 64, 78, 84, 72,
      87, 59, 75, 82, 67, 91, 55, 80, 85, 63, 89, 70, 77, 83, 66, 93, 61, 79, 88, 57, 90, 73, 82,
      68, 86, 54, 76, 84, 62, 95, 69, 78, 81, 65, 87, 58, 74, 83, 71, 92, 60, 80, 85, 67, 89, 53,
      77, 82, 64, 91, 72, 79, 86, 56, 94, 68, 75, 83, 63, 88, 70, 81, 85, 59, 90, 66, 78, 84, 74,
      87, 55, 76, 82, 62, 93, 69, 80, 86, 65, 89, 51, 73, 83, 71, 92, 60, 79, 85, 67, 88, 57, 77,
      81, 64, 91, 72, 78, 84, 68, 86, 54, 75, 82, 63, 90, 70, 80, 87, 59, 94, 66, 76, 83, 61, 89,
      52, 74, 85, 67, 93, 58, 79, 81, 65, 88, 73, 78, 84, 69, 91, 55, 82, 86, 62, 77, 71, 80, 83,
      64, 90, 68, 76, 85, 56, 87, 72, 79, 82, 63, 95,
    ],
    bin: { mode: 'targetCount', count: 10 },
    title: 'Exam Score Distribution',
    axisXTitle: 'Score',
    axisYTitle: 'Count',
  },
  description:
    'A histogram is a chart that displays data distribution, using bars to represent the frequency of data points within a certain range. The height (or length) of each bar represents the number of data points falling within a specific interval, the X-axis represents the range of data values, and the Y-axis represents the frequency or count. Histograms are primarily used to represent the distribution of continuous variables and help analyze the central tendency, dispersion, and shape of data. The difference between a histogram and a bar chart: a histogram reflects data distribution, while a bar chart only compares values. In terms of data structure, a bar chart requires a categorical variable that is discrete (e.g., Class 1, Class 2, Class 3), so there are gaps between bars. But histogram data consists of continuous numerical variables (e.g., scores), so there are no gaps between bars.',
  knowledge: {
    introduction:
      'A histogram is a chart that displays data distribution, using bars to represent the frequency of data points within a certain range. The height (or length) of each bar represents the number of data points falling within a specific interval, the X-axis represents the range of data values, and the Y-axis represents the frequency or count. Histograms are primarily used to represent the distribution of continuous variables and help analyze the central tendency, dispersion, and shape of data. The difference between a histogram and a bar chart: a histogram reflects data distribution, while a bar chart only compares values. In terms of data structure, a bar chart requires a categorical variable that is discrete (e.g., Class 1, Class 2, Class 3), so there are gaps between bars. But histogram data consists of continuous numerical variables (e.g., scores), so there are no gaps between bars.',
    useCases: [
      'Observe data distribution patterns, such as normal distribution, skewed distribution, etc.',
      'Identify central regions and extreme values in data, helping analyze data variability and centrality.',
      'Process continuous data by dividing it into multiple intervals and counting the frequency of each interval.',
    ],
    config: [
      {
        name: 'Configuration Options',
        config: [
          {
            property: 'type',
            type: 'required',
            valueType: 'string',
            description: 'Value must be "histogram".',
          },
          {
            property: 'data',
            type: 'required',
            valueType: 'number[]',
            description: 'Chart data.',
          },
          {
            property: 'bin',
            type: 'optional',
            valueType: 'Object',
            sdkAvailability: SDK_AVAILABILITY.histogramBin,
            description:
              'Choose targetCount with an integer count from 1 to 1000, or fixedWidth with width and optional boundary (default 0).',
          },
          {
            property: 'binColor',
            type: 'optional',
            valueType: 'Object',
            sdkAvailability: SDK_AVAILABILITY.histogramBinColor,
            description:
              'Use thresholds to map bin centers to palette colors without changing counts.',
          },
          {
            property: 'separateZero',
            type: 'optional',
            valueType: 'boolean',
            sdkAvailability: SDK_AVAILABILITY.histogramSeparateZero,
            description: 'Show exact zeros as a separate count at x = 0. Defaults to false.',
          },
          {
            property: 'annotations',
            type: 'optional',
            valueType: 'Array',
            sdkAvailability: SDK_AVAILABILITY.histogramAnnotations,
            description:
              'Use thresholdX for numeric references, or path for value and count coordinates.',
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
        ],
      },
    ],
  },
  examples: [
    latencyExample,
    {
      title: 'Exam scores (target: 10 bins)',
      sdkCapabilities: ['histogramBin'] as const,
      description: 'Exam scores (target: 10 bins)',
      json: {
        type: 'histogram',
        data: [
          68, 72, 85, 56, 91, 74, 63, 88, 79, 67, 82, 95, 58, 76, 84, 71, 93, 65, 78, 87, 52, 73,
          81, 69, 90, 62, 75, 86, 59, 77, 83, 70, 94, 66, 80, 89, 55, 72, 85, 64, 92, 68, 76, 83,
          57, 88, 74, 81, 67, 95, 61, 79, 86, 53, 91, 70, 78, 84, 63, 87, 75, 82, 69, 93, 58, 73,
          80, 66, 89, 54, 77, 85, 62, 90, 71, 79, 83, 65, 94, 60, 76, 88, 56, 92, 68, 81, 74, 86,
          64, 78, 84, 72, 87, 59, 75, 82, 67, 91, 55, 80, 85, 63, 89, 70, 77, 83, 66, 93, 61, 79,
          88, 57, 90, 73, 82, 68, 86, 54, 76, 84, 62, 95, 69, 78, 81, 65, 87, 58, 74, 83, 71, 92,
          60, 80, 85, 67, 89, 53, 77, 82, 64, 91, 72, 79, 86, 56, 94, 68, 75, 83, 63, 88, 70, 81,
          85, 59, 90, 66, 78, 84, 74, 87, 55, 76, 82, 62, 93, 69, 80, 86, 65, 89, 51, 73, 83, 71,
          92, 60, 79, 85, 67, 88, 57, 77, 81, 64, 91, 72, 78, 84, 68, 86, 54, 75, 82, 63, 90, 70,
          80, 87, 59, 94, 66, 76, 83, 61, 89, 52, 74, 85, 67, 93, 58, 79, 81, 65, 88, 73, 78, 84,
          69, 91, 55, 82, 86, 62, 77, 71, 80, 83, 64, 90, 68, 76, 85, 56, 87, 72, 79, 82, 63, 95,
        ],
        bin: { mode: 'targetCount', count: 10 },
        title: 'Exam Score Distribution',
        axisXTitle: 'Score',
        axisYTitle: 'Count',
      },
      dsl: 'vis histogram\ndata\n  - 68\n  - 72\n  - 85\n  - 56\n  - 91\n  - 74\n  - 63\n  - 88\n  - 79\n  - 67\n  - 82\n  - 95\n  - 58\n  - 76\n  - 84\n  - 71\n  - 93\n  - 65\n  - 78\n  - 87\n  - 52\n  - 73\n  - 81\n  - 69\n  - 90\n  - 62\n  - 75\n  - 86\n  - 59\n  - 77\n  - 83\n  - 70\n  - 94\n  - 66\n  - 80\n  - 89\n  - 55\n  - 72\n  - 85\n  - 64\n  - 92\n  - 68\n  - 76\n  - 83\n  - 57\n  - 88\n  - 74\n  - 81\n  - 67\n  - 95\n  - 61\n  - 79\n  - 86\n  - 53\n  - 91\n  - 70\n  - 78\n  - 84\n  - 63\n  - 87\n  - 75\n  - 82\n  - 69\n  - 93\n  - 58\n  - 73\n  - 80\n  - 66\n  - 89\n  - 54\n  - 77\n  - 85\n  - 62\n  - 90\n  - 71\n  - 79\n  - 83\n  - 65\n  - 94\n  - 60\n  - 76\n  - 88\n  - 56\n  - 92\n  - 68\n  - 81\n  - 74\n  - 86\n  - 64\n  - 78\n  - 84\n  - 72\n  - 87\n  - 59\n  - 75\n  - 82\n  - 67\n  - 91\n  - 55\n  - 80\n  - 85\n  - 63\n  - 89\n  - 70\n  - 77\n  - 83\n  - 66\n  - 93\n  - 61\n  - 79\n  - 88\n  - 57\n  - 90\n  - 73\n  - 82\n  - 68\n  - 86\n  - 54\n  - 76\n  - 84\n  - 62\n  - 95\n  - 69\n  - 78\n  - 81\n  - 65\n  - 87\n  - 58\n  - 74\n  - 83\n  - 71\n  - 92\n  - 60\n  - 80\n  - 85\n  - 67\n  - 89\n  - 53\n  - 77\n  - 82\n  - 64\n  - 91\n  - 72\n  - 79\n  - 86\n  - 56\n  - 94\n  - 68\n  - 75\n  - 83\n  - 63\n  - 88\n  - 70\n  - 81\n  - 85\n  - 59\n  - 90\n  - 66\n  - 78\n  - 84\n  - 74\n  - 87\n  - 55\n  - 76\n  - 82\n  - 62\n  - 93\n  - 69\n  - 80\n  - 86\n  - 65\n  - 89\n  - 51\n  - 73\n  - 83\n  - 71\n  - 92\n  - 60\n  - 79\n  - 85\n  - 67\n  - 88\n  - 57\n  - 77\n  - 81\n  - 64\n  - 91\n  - 72\n  - 78\n  - 84\n  - 68\n  - 86\n  - 54\n  - 75\n  - 82\n  - 63\n  - 90\n  - 70\n  - 80\n  - 87\n  - 59\n  - 94\n  - 66\n  - 76\n  - 83\n  - 61\n  - 89\n  - 52\n  - 74\n  - 85\n  - 67\n  - 93\n  - 58\n  - 79\n  - 81\n  - 65\n  - 88\n  - 73\n  - 78\n  - 84\n  - 69\n  - 91\n  - 55\n  - 82\n  - 86\n  - 62\n  - 77\n  - 71\n  - 80\n  - 83\n  - 64\n  - 90\n  - 68\n  - 76\n  - 85\n  - 56\n  - 87\n  - 72\n  - 79\n  - 82\n  - 63\n  - 95\nbin\n  mode targetCount\n  count 10\ntitle "Exam Score Distribution"\naxisXTitle Score\naxisYTitle Count',
    },
    {
      title: 'Product weights (target: 15 bins)',
      sdkCapabilities: ['histogramBin'] as const,
      description: 'Product weights (target: 15 bins)',
      json: {
        type: 'histogram',
        data: [
          485, 492, 501, 508, 497, 515, 489, 503, 495, 510, 482, 498, 506, 491, 518, 487, 504, 496,
          512, 480, 499, 507, 493, 516, 484, 502, 494, 511, 486, 505, 497, 513, 481, 500, 509, 490,
          517, 483, 501, 495, 514, 488, 506, 492, 510, 479, 498, 504, 489, 519, 485, 503, 496, 512,
          482, 500, 508, 491, 515, 487, 505, 494, 511, 483, 502, 497, 513, 486, 507, 493, 518, 480,
          499, 505, 490, 516, 484, 503, 495, 510, 488, 501, 509, 492, 514, 481, 498, 506, 494, 512,
          485, 504, 496, 511, 483, 500, 507, 491, 517, 487, 502, 495, 513, 479, 499, 508, 490, 515,
          482, 505, 493, 510, 486, 503, 497, 512, 484, 501, 509, 494, 516, 488, 506, 492, 514, 480,
          498, 504, 491, 518, 485, 502, 496, 511, 483, 500, 507, 489, 513, 487, 505, 495, 510, 481,
          499, 508, 493, 517, 484, 503, 497, 512, 486, 501, 506, 490, 515, 482, 504, 494, 509, 488,
          500, 507, 491, 514, 485, 502, 496, 511, 479, 498, 505, 493, 516, 483, 503, 497, 510, 487,
          508, 492, 513, 480, 499, 504, 490, 518, 484, 501, 495, 512, 486, 506, 494, 509, 482, 500,
          507, 491, 515, 488, 503, 496, 511, 485, 502, 498, 514, 481, 505, 493, 510, 487, 508, 497,
          512, 483, 499, 504, 490, 517, 486, 501, 495, 509, 479, 506, 492, 513, 484, 500, 507, 494,
          516, 488, 503, 496, 511, 482, 498, 505, 491, 515, 485, 502, 497, 510,
        ],
        bin: { mode: 'targetCount', count: 15 },
        title: 'Product Weight Distribution',
        axisXTitle: 'Weight (g)',
        axisYTitle: 'Frequency',
      },
      dsl: 'vis histogram\ndata\n  - 485\n  - 492\n  - 501\n  - 508\n  - 497\n  - 515\n  - 489\n  - 503\n  - 495\n  - 510\n  - 482\n  - 498\n  - 506\n  - 491\n  - 518\n  - 487\n  - 504\n  - 496\n  - 512\n  - 480\n  - 499\n  - 507\n  - 493\n  - 516\n  - 484\n  - 502\n  - 494\n  - 511\n  - 486\n  - 505\n  - 497\n  - 513\n  - 481\n  - 500\n  - 509\n  - 490\n  - 517\n  - 483\n  - 501\n  - 495\n  - 514\n  - 488\n  - 506\n  - 492\n  - 510\n  - 479\n  - 498\n  - 504\n  - 489\n  - 519\n  - 485\n  - 503\n  - 496\n  - 512\n  - 482\n  - 500\n  - 508\n  - 491\n  - 515\n  - 487\n  - 505\n  - 494\n  - 511\n  - 483\n  - 502\n  - 497\n  - 513\n  - 486\n  - 507\n  - 493\n  - 518\n  - 480\n  - 499\n  - 505\n  - 490\n  - 516\n  - 484\n  - 503\n  - 495\n  - 510\n  - 488\n  - 501\n  - 509\n  - 492\n  - 514\n  - 481\n  - 498\n  - 506\n  - 494\n  - 512\n  - 485\n  - 504\n  - 496\n  - 511\n  - 483\n  - 500\n  - 507\n  - 491\n  - 517\n  - 487\n  - 502\n  - 495\n  - 513\n  - 479\n  - 499\n  - 508\n  - 490\n  - 515\n  - 482\n  - 505\n  - 493\n  - 510\n  - 486\n  - 503\n  - 497\n  - 512\n  - 484\n  - 501\n  - 509\n  - 494\n  - 516\n  - 488\n  - 506\n  - 492\n  - 514\n  - 480\n  - 498\n  - 504\n  - 491\n  - 518\n  - 485\n  - 502\n  - 496\n  - 511\n  - 483\n  - 500\n  - 507\n  - 489\n  - 513\n  - 487\n  - 505\n  - 495\n  - 510\n  - 481\n  - 499\n  - 508\n  - 493\n  - 517\n  - 484\n  - 503\n  - 497\n  - 512\n  - 486\n  - 501\n  - 506\n  - 490\n  - 515\n  - 482\n  - 504\n  - 494\n  - 509\n  - 488\n  - 500\n  - 507\n  - 491\n  - 514\n  - 485\n  - 502\n  - 496\n  - 511\n  - 479\n  - 498\n  - 505\n  - 493\n  - 516\n  - 483\n  - 503\n  - 497\n  - 510\n  - 487\n  - 508\n  - 492\n  - 513\n  - 480\n  - 499\n  - 504\n  - 490\n  - 518\n  - 484\n  - 501\n  - 495\n  - 512\n  - 486\n  - 506\n  - 494\n  - 509\n  - 482\n  - 500\n  - 507\n  - 491\n  - 515\n  - 488\n  - 503\n  - 496\n  - 511\n  - 485\n  - 502\n  - 498\n  - 514\n  - 481\n  - 505\n  - 493\n  - 510\n  - 487\n  - 508\n  - 497\n  - 512\n  - 483\n  - 499\n  - 504\n  - 490\n  - 517\n  - 486\n  - 501\n  - 495\n  - 509\n  - 479\n  - 506\n  - 492\n  - 513\n  - 484\n  - 500\n  - 507\n  - 494\n  - 516\n  - 488\n  - 503\n  - 496\n  - 511\n  - 482\n  - 498\n  - 505\n  - 491\n  - 515\n  - 485\n  - 502\n  - 497\n  - 510\nbin\n  mode targetCount\n  count 15\ntitle "Product Weight Distribution"\naxisXTitle "Weight (g)"\naxisYTitle Frequency',
    },
    {
      title: 'Bimodal distribution (target: 20 bins)',
      sdkCapabilities: ['histogramBin'] as const,
      description: 'Bimodal distribution (target: 20 bins)',
      json: {
        type: 'histogram',
        data: [
          32, 35, 38, 33, 36, 40, 34, 37, 31, 39, 35, 33, 36, 38, 34, 37, 32, 40, 35, 39, 33, 36,
          38, 34, 37, 31, 35, 40, 32, 36, 39, 33, 37, 34, 38, 35, 41, 30, 36, 33, 37, 34, 39, 32,
          35, 38, 36, 40, 31, 37, 72, 75, 78, 73, 76, 80, 74, 77, 71, 79, 75, 73, 76, 78, 74, 77,
          72, 80, 75, 79, 73, 76, 78, 74, 77, 71, 75, 80, 72, 76, 79, 73, 77, 74, 78, 75, 81, 70,
          76, 73, 77, 74, 79, 72, 75, 78, 76, 80, 71, 77, 50, 55, 60, 45, 52, 58, 48, 54, 62, 46,
          53, 57, 49, 56, 61, 47, 51, 59, 44, 63, 32, 35, 38, 34, 37, 36, 33, 39, 31, 40, 35, 37,
          34, 38, 36, 32, 39, 33, 41, 30, 72, 75, 78, 74, 77, 76, 73, 79, 71, 80, 75, 77, 74, 78,
          76, 72, 79, 73, 81, 70, 35, 38, 34, 36, 33, 39, 37, 40, 32, 31, 36, 38, 34, 37, 35, 33,
          39, 40, 32, 36, 75, 78, 74, 76, 73, 79, 77, 80, 72, 71, 76, 78, 74, 77, 75, 73, 79, 80,
          72, 76, 50, 55, 60, 48, 53, 57, 46, 52, 58, 49, 54, 62, 47, 56, 61, 51, 59, 45, 63, 44,
          35, 37, 34, 38, 36, 33, 39, 40, 32, 31, 36, 35, 37, 34, 38, 33, 39, 41, 30, 40, 75, 77,
          74, 78, 76, 73, 79, 80, 72, 71, 76, 75, 77, 74, 78, 73, 79, 81, 70, 80, 50, 52, 58, 48,
          55, 60, 46, 53, 57, 49, 54, 62, 47, 51, 59, 45, 56, 61, 44, 63, 35, 34, 38, 36, 37, 33,
          39, 40, 32, 31, 36, 35, 37, 34, 38, 36, 39, 41, 30, 40, 33, 75, 74, 78, 76, 77, 73, 79,
          80, 72, 71, 76, 75, 77, 74, 78, 76, 79, 81, 70, 80, 73, 50, 55, 58, 48, 52, 60, 46, 53,
          57, 49, 54, 62, 47, 51, 59, 45, 56, 61, 44, 63,
        ],
        bin: { mode: 'targetCount', count: 20 },
        title: 'Bimodal Distribution Data',
        axisXTitle: 'Value',
        axisYTitle: 'Frequency',
      },
      dsl: 'vis histogram\ndata\n  - 32\n  - 35\n  - 38\n  - 33\n  - 36\n  - 40\n  - 34\n  - 37\n  - 31\n  - 39\n  - 35\n  - 33\n  - 36\n  - 38\n  - 34\n  - 37\n  - 32\n  - 40\n  - 35\n  - 39\n  - 33\n  - 36\n  - 38\n  - 34\n  - 37\n  - 31\n  - 35\n  - 40\n  - 32\n  - 36\n  - 39\n  - 33\n  - 37\n  - 34\n  - 38\n  - 35\n  - 41\n  - 30\n  - 36\n  - 33\n  - 37\n  - 34\n  - 39\n  - 32\n  - 35\n  - 38\n  - 36\n  - 40\n  - 31\n  - 37\n  - 72\n  - 75\n  - 78\n  - 73\n  - 76\n  - 80\n  - 74\n  - 77\n  - 71\n  - 79\n  - 75\n  - 73\n  - 76\n  - 78\n  - 74\n  - 77\n  - 72\n  - 80\n  - 75\n  - 79\n  - 73\n  - 76\n  - 78\n  - 74\n  - 77\n  - 71\n  - 75\n  - 80\n  - 72\n  - 76\n  - 79\n  - 73\n  - 77\n  - 74\n  - 78\n  - 75\n  - 81\n  - 70\n  - 76\n  - 73\n  - 77\n  - 74\n  - 79\n  - 72\n  - 75\n  - 78\n  - 76\n  - 80\n  - 71\n  - 77\n  - 50\n  - 55\n  - 60\n  - 45\n  - 52\n  - 58\n  - 48\n  - 54\n  - 62\n  - 46\n  - 53\n  - 57\n  - 49\n  - 56\n  - 61\n  - 47\n  - 51\n  - 59\n  - 44\n  - 63\n  - 32\n  - 35\n  - 38\n  - 34\n  - 37\n  - 36\n  - 33\n  - 39\n  - 31\n  - 40\n  - 35\n  - 37\n  - 34\n  - 38\n  - 36\n  - 32\n  - 39\n  - 33\n  - 41\n  - 30\n  - 72\n  - 75\n  - 78\n  - 74\n  - 77\n  - 76\n  - 73\n  - 79\n  - 71\n  - 80\n  - 75\n  - 77\n  - 74\n  - 78\n  - 76\n  - 72\n  - 79\n  - 73\n  - 81\n  - 70\n  - 35\n  - 38\n  - 34\n  - 36\n  - 33\n  - 39\n  - 37\n  - 40\n  - 32\n  - 31\n  - 36\n  - 38\n  - 34\n  - 37\n  - 35\n  - 33\n  - 39\n  - 40\n  - 32\n  - 36\n  - 75\n  - 78\n  - 74\n  - 76\n  - 73\n  - 79\n  - 77\n  - 80\n  - 72\n  - 71\n  - 76\n  - 78\n  - 74\n  - 77\n  - 75\n  - 73\n  - 79\n  - 80\n  - 72\n  - 76\n  - 50\n  - 55\n  - 60\n  - 48\n  - 53\n  - 57\n  - 46\n  - 52\n  - 58\n  - 49\n  - 54\n  - 62\n  - 47\n  - 56\n  - 61\n  - 51\n  - 59\n  - 45\n  - 63\n  - 44\n  - 35\n  - 37\n  - 34\n  - 38\n  - 36\n  - 33\n  - 39\n  - 40\n  - 32\n  - 31\n  - 36\n  - 35\n  - 37\n  - 34\n  - 38\n  - 33\n  - 39\n  - 41\n  - 30\n  - 40\n  - 75\n  - 77\n  - 74\n  - 78\n  - 76\n  - 73\n  - 79\n  - 80\n  - 72\n  - 71\n  - 76\n  - 75\n  - 77\n  - 74\n  - 78\n  - 73\n  - 79\n  - 81\n  - 70\n  - 80\n  - 50\n  - 52\n  - 58\n  - 48\n  - 55\n  - 60\n  - 46\n  - 53\n  - 57\n  - 49\n  - 54\n  - 62\n  - 47\n  - 51\n  - 59\n  - 45\n  - 56\n  - 61\n  - 44\n  - 63\n  - 35\n  - 34\n  - 38\n  - 36\n  - 37\n  - 33\n  - 39\n  - 40\n  - 32\n  - 31\n  - 36\n  - 35\n  - 37\n  - 34\n  - 38\n  - 36\n  - 39\n  - 41\n  - 30\n  - 40\n  - 33\n  - 75\n  - 74\n  - 78\n  - 76\n  - 77\n  - 73\n  - 79\n  - 80\n  - 72\n  - 71\n  - 76\n  - 75\n  - 77\n  - 74\n  - 78\n  - 76\n  - 79\n  - 81\n  - 70\n  - 80\n  - 73\n  - 50\n  - 55\n  - 58\n  - 48\n  - 52\n  - 60\n  - 46\n  - 53\n  - 57\n  - 49\n  - 54\n  - 62\n  - 47\n  - 51\n  - 59\n  - 45\n  - 56\n  - 61\n  - 44\n  - 63\nbin\n  mode targetCount\n  count 20\ntitle "Bimodal Distribution Data"\naxisXTitle Value\naxisYTitle Frequency',
    },
  ],
};
