import { createChart } from '@antv/g2-ssr';
import { type RadarProps } from '@antv/gpt-vis/dist/esm/Radar';
import { THEME_MAP } from '../theme';
import { FontFamily } from '../types';
import { getTitle, groupBy } from '../util';
import { CommonOptions } from './types';

type RadarStyle = {
  lineWidth?: number;
  backgroundColor?: string;
  palette?: string[];
  texture?: 'rough' | 'default';
};

export type RadarOptions = CommonOptions &
  RadarProps & {
    align?: boolean;
    style?: RadarStyle;
  };

/**
 * Transform data:
  [
    { group: 'London', name: 'Jan.', value: 18.9 },
    { group: 'London', name: 'Feb.', value: 28.8 },
    { group: 'London', name: 'Mar.', value: 39.3 },
    { group: 'London', name: 'Apr.', value: 81.4 },
    { group: 'London', name: 'May', value: 47 },
    { group: 'London', name: 'Jun.', value: 20.3 },
    { group: 'London', name: 'Jul.', value: 24 },
    { group: 'London', name: 'Aug.', value: 35.6 },
    { group: 'Berlin', name: 'Jan.', value: 12.4 },
    { group: 'Berlin', name: 'Feb.', value: 23.2 },
    { group: 'Berlin', name: 'Mar.', value: 34.5 },
    { group: 'Berlin', name: 'Apr.', value: 99.7 },
    { group: 'Berlin', name: 'May', value: 52.6 },
    { group: 'Berlin', name: 'Jun.', value: 35.5 },
    { group: 'Berlin', name: 'Jul.', value: 37.4 },
    { group: 'Berlin', name: 'Aug.', value: 42.4 },
  ];
 * to
  [
    { name: 'London', data: [ { name: 'Jan.', value: 18.9 }, ... ] },
    { name: 'Berlin', data: [ { name: 'Jan.', value: 12.4 }, ... ] },
  ]
 */
function transformRadartoParallel(data: any[]) {
  if (!data || data.length === 0) {
    return [];
  }

  const groups = groupBy(data, (d) => d.group || '');

  return Object.entries(groups).map(([group, values]) => {
    const paralleValues = ((values || []) as any[]).reduce((acc, { name, value }) => {
      acc[name] = value;
      return acc;
    }, {});
    return {
      ...paralleValues,
      group,
    };
  });
}

/**
 * With independent scales the center is another value on each axis, so it gets no label. An axis
 * with negative values keeps the labels that tell its range: zero, the outer end and, if there is
 * room for it, the lowest value next to the center.
 */
function getSignedLabels(index: number) {
  const keep = (_: unknown, tick: number, ticks: unknown[]) => {
    const zero = ticks.findIndex((value) => Number(value) === 0);
    if (tick === 0) return false;
    return zero < 1 || tick === zero || tick === ticks.length - 1 || (tick === 1 && zero > 2);
  };
  if (index > 0) return { tickFilter: keep };
  // The first axis also draws the grid, so it keeps its ticks. G2 ignores tickCount for the ticks
  // it passes to labelFilter, but not for those of labelFormatter.
  return {
    labelFormatter: (value: number, tick: number, ticks: unknown[]) =>
      keep(value, tick, ticks) ? String(value) : '',
  };
}

/**
 * The zero line of a shared scale. G2 styles all rings of one grid alike, so the second axis draws
 * this ring as its own grid.
 */
function getZeroRing(stroke: string) {
  return {
    grid: true,
    // A grid needs two rings. The first tick is the center, where a ring has no size.
    gridFilter: ({ label }: { label: string }, index: number) => index === 0 || Number(label) === 0,
    gridStroke: stroke,
    gridStrokeOpacity: 0.7,
    gridLineWidth: 1,
    gridLineDash: [0, 0],
  };
}

export async function Radar(options: RadarOptions) {
  const {
    data,
    title,
    align = false,
    width = 600,
    height = 400,
    theme = 'default',
    renderPlugins,
    style = {},
  } = options;

  const parallelData = transformRadartoParallel(data);
  const position = Object.keys(parallelData[0] || {}).filter((key) => key !== 'group');
  const { backgroundColor, palette, texture = 'default', lineWidth = 2 } = style;

  // Each axis covers zero and its own values, or all values when they are aligned.
  const extents = position.map((name): [number, number] => {
    const values = (
      align ? data.map((d: any) => d.value) : parallelData.map((row) => row[name])
    ).filter((v: any) => v != null && !isNaN(v));
    return [Math.min(0, ...values), Math.max(0, ...values)];
  });
  const signed = extents.some(([min]) => min < 0);

  return await createChart({
    devicePixelRatio: 3,
    title: getTitle(title, texture),
    theme: THEME_MAP[theme],
    width,
    height,
    inset: 18,
    type: 'line',
    data: parallelData,
    coordinate: { type: 'radar' },
    encode: {
      position,
      color: 'group',
    },
    style: {
      lineWidth: lineWidth,
      lineCap: 'round',
      lineJoin: 'round',
      ...(texture === 'rough' ? { lineWidth: 0.5 } : {}),
    },
    ...(backgroundColor ? { viewStyle: { viewFill: backgroundColor } } : {}),
    legend: {
      color: parallelData.length > 1 ? { itemMarker: 'point' } : false,
      ...(texture === 'rough' ? { itemLabelFontFamily: FontFamily.ROUGH } : {}),
    },
    scale: {
      ...Object.fromEntries(
        extents.map(([domainMin, domainMax], i) => [
          `position${i === 0 ? '' : i}`,
          // G2 cannot draw an axis with the empty domain [0, 0].
          { domainMin, domainMax: domainMin === domainMax ? 1 : domainMax, nice: true },
        ]),
      ),
      ...(palette?.[0]
        ? {
            color: {
              range: palette,
            },
          }
        : {}),
    },
    axis: Object.fromEntries(
      extents.map(([min, max], i) => {
        const zeroRing = align && i === 1 && min < 0 && max > 0;
        return [
          `position${i === 0 ? '' : i}`,
          {
            zIndex: 1,
            titleFontSize: 10,
            titleSpacing: 8,
            label: align ? i === 0 : true,
            labelFill: theme === 'dark' ? '#fff' : '#000',
            labelOpacity: 0.45,
            labelFontSize: 10,
            line: align ? i === 0 : true,
            lineFill: '#000',
            lineStrokeOpacity: 0.25,
            tickFilter: (_: string, idx: number) => {
              return !(i !== 0 && idx === 0) || zeroRing;
            },
            ...(signed && !align ? getSignedLabels(i) : {}),
            tickCount: 4,
            gridStrokeOpacity: 0.45,
            gridStroke: theme === 'dark' ? '#fff' : '#000',
            gridLineWidth: 1,
            gridLineDash: [4, 4],
            ...(texture === 'rough'
              ? { titleFontFamily: FontFamily.ROUGH, labelFontFamily: FontFamily.ROUGH }
              : {}),
            // The radar styles of the G2 theme take precedence over plain axis options.
            ...(zeroRing ? { important: getZeroRing(theme === 'dark' ? '#fff' : '#000') } : {}),
          },
        ];
      }),
    ),
    interaction: { tooltip: false },
    renderPlugins,
    // TODO: area and point area not supported in radar chart yet
    // children: [
    //   {
    //     type: 'area',
    //     style: { fillOpacity: 0.4 },
    //   },
    //   {
    //     type: 'line',
    //     style: { lineWidth: 2 },
    //   },
    //   {
    //     type: 'point',
    //     encode: { shape: 'point' },
    //     style: { fill: 'white', lineWidth: 1 },
    //   },
    // ],
  });
}
