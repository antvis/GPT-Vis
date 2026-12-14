import assert from 'node:assert/strict';
import type { VisualCase } from './fixture';
import * as fixtures from './fixtures';

export type { VisualCase } from './fixture';

// Each page has six fixed slots. Append to an empty slot or add a page; do not reorder old slots.
export const sheets = new Map<string, (VisualCase | null)[]>([
  [
    'charts-trends-01',
    [
      fixtures.lineTrend,
      fixtures.lineLegendDark,
      fixtures.areaStacked,
      fixtures.dualAxesCombo,
      fixtures.waterfallSignedLabels,
    ],
  ],
  [
    'charts-comparisons-01',
    [
      fixtures.columnGrouped,
      fixtures.columnStacked,
      fixtures.barSignedLabels,
      fixtures.pieDonut,
      fixtures.radarProfiles,
      fixtures.funnelStages,
    ],
  ],
  [
    'charts-comparisons-02',
    [
      fixtures.treemapHierarchy,
      fixtures.liquidCircle,
      fixtures.vennIntersections,
      fixtures.columnNarrow,
    ],
  ],
  [
    'charts-distributions-01',
    [
      fixtures.histogramBins,
      fixtures.boxplotGrouped,
      fixtures.violinDensity,
      fixtures.scatterGroups,
      fixtures.quadrantBubbles,
    ],
  ],
  [
    'charts-relationships-01',
    [
      fixtures.networkGraphDagre,
      fixtures.flowDiagramSequence,
      fixtures.sankeyJustified,
      fixtures.organizationChartHierarchy,
      fixtures.indentedTreeHierarchy,
      fixtures.mindmapBranches,
    ],
  ],
  ['charts-relationships-02', [fixtures.fishboneDiagramCauses]],
  [
    'charts-text-01',
    [
      fixtures.tableNumeric,
      fixtures.summaryNarrative,
      fixtures.wordCloudWeights,
      fixtures.lineWrapperCode,
    ],
  ],
  [
    'annotations-drawing-01',
    [
      fixtures.pathLine,
      fixtures.rangeLine,
      fixtures.connectorDimension,
      fixtures.pointDropGuides,
      fixtures.textGraph,
      fixtures.highlightSummary,
    ],
  ],
  [
    'annotations-observations-01',
    [
      fixtures.maxXDefault,
      fixtures.minXDefault,
      fixtures.maxYDefault,
      fixtures.minYDefault,
      fixtures.firstDefault,
      fixtures.lastDefault,
    ],
  ],
  [
    'annotations-observations-02',
    [fixtures.peakDefault, fixtures.valleyDefault, fixtures.peakProminent],
  ],
  [
    'annotations-ranking-01',
    [
      fixtures.topNDefault,
      fixtures.bottomNDefault,
      fixtures.groupDefault,
      fixtures.contributionDefault,
      fixtures.groupStacked,
    ],
  ],
  [
    'annotations-statistics-01',
    [
      fixtures.meanDefault,
      fixtures.medianDefault,
      fixtures.quantileDefault,
      fixtures.outlierDefault,
      fixtures.centroidDefault,
      fixtures.meanXAxis,
    ],
  ],
  [
    'annotations-thresholds-01',
    [
      fixtures.thresholdXDefault,
      fixtures.thresholdYDefault,
      fixtures.targetDefault,
      fixtures.thresholdHighlightDefault,
      fixtures.thresholdHighlightBelow,
      fixtures.targetPath,
    ],
  ],
  [
    'annotations-regions-01',
    [
      fixtures.rangeXDefault,
      fixtures.rangeYDefault,
      fixtures.rangeInsideDefault,
      fixtures.rangeOutsideDefault,
      fixtures.quadrantDefault,
    ],
  ],
  [
    'annotations-events-01',
    [
      fixtures.eventDefault,
      fixtures.crossingDefault,
      fixtures.eventMultiple,
      fixtures.crossingSeries,
    ],
  ],
]);

const fixtureIds = Object.values(fixtures).map(({ id }) => id);
const placedIds = [...sheets.values()].flat().flatMap((item) => (item ? [item.id] : []));
assert.equal(new Set(fixtureIds).size, fixtureIds.length, 'Visual fixture IDs must be unique');
assert.deepEqual(
  placedIds.sort(),
  fixtureIds.sort(),
  'Place each exported visual fixture in a sheet exactly once',
);
