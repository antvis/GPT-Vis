/** Complete axis fields alone specify coordinates; other objects select existing data. */
export type AnnotationData<T extends object = Record<string, string | number>> = Partial<T>;

interface LabelStyle {
  labelFill?: string;
  labelFontSize?: number;
}

interface StrokeStyle extends LabelStyle {
  stroke?: string;
  lineWidth?: number;
}

interface LineStyle extends StrokeStyle {
  lineDash?: number[];
}

interface RangeStyle extends LineStyle {
  fill?: string;
  fillOpacity?: number;
}

interface PointStyle extends StrokeStyle {
  /** Line markers keep the original point color when matched. Other charts keep existing points visible. */
  fill?: string;
  /** Marker size in pixels, matching theme point sizing: circle radius; other shapes scale proportionally. */
  size?: number;
}

interface HighlightStyle extends StrokeStyle {
  /** Preserve the original series color unless explicitly overridden. */
  fill?: string;
  fillOpacity?: number;
  /** Opacity of unselected content; multiple highlights use the lowest value. Defaults follow the theme. */
  dimOpacity?: number;
}

/** Shared label and style options; each annotation supplies its supported style subset. */
export interface AnnotationOptions<TStyle extends LabelStyle = LabelStyle> {
  /** Omit for the annotation's default (no label for trendLine), set text, or use '' to hide it. */
  label?: string;
  style?: TStyle;
}

type NumericAnnotationOptions<TStyle extends LabelStyle> = AnnotationOptions<TStyle> & {
  /** D3 format for generated numeric values only. Explicit label text takes precedence. */
  format?: string;
};

/** Select original observations without exposing renderer-specific fields. */
type Selection<T extends object> = AnnotationData<T> | AnnotationData<T>[];

type TableTarget<T extends object> =
  { row: AnnotationData<T>; column?: keyof T & string } | { row?: never; column: keyof T & string };

/** Calculation field and optional candidate rows / emphasized column. */
type TableMapping<T extends object> = {
  field: keyof T & string;
  row?: Selection<T>;
  column?: keyof T & string;
};

type PathOptions<T extends object> = AnnotationOptions<LineStyle> & {
  /** One axis field: span the plot. Two or more positions: connect with straight segments in input order. */
  data: Selection<T>;
};

/** @internal The ordered numeric pair shared by range configuration and selection. */
export type NumericBounds = [lower: number, upper: number];

type BandOptions = {
  /** Line charts: each sample gives the original X value and its ordered Y bounds. */
  range: [x: string | number, ...NumericBounds][];
};

type RangeOptions<T extends object> = AnnotationOptions<RangeStyle> &
  (
    | {
        /** Only axis fields are accepted at runtime. An omitted axis spans the plot. */
        data: { [K in keyof T]?: [T[K], T[K]] };
        /** Recolor the marks inside a fixed region without changing area fills. */
        highlight?: boolean;
        range?: never;
      }
    | (BandOptions & { data?: Selection<T>; highlight?: never })
  );

type ConnectorOptions<T extends object> = AnnotationOptions<LineStyle> & {
  /** Two anchors to connect or compare; labels and computed results come from the caller. */
  data: [AnnotationData<T>, AnnotationData<T>];
  /** Line and curve point to the second anchor; dimension has two arrows; bracket has none. */
  shape?: 'line' | 'curve' | 'dimension' | 'bracket';
  /** Span of dimension/bracket. Defaults to vertical for dimension, horizontal for bracket. */
  orientation?: 'horizontal' | 'vertical';
};

type PointOptions<T extends object> = AnnotationOptions<PointStyle> & {
  /** Arrays draw one marker per object, never a connected path. */
  data: Selection<T>;
  /** Animate the halo by default; false keeps it static. Respects reduced-motion preferences. */
  pulse?: boolean;
};

type TextOptions<T extends object> = AnnotationOptions & {
  data: AnnotationData<T>;
  label: string;
};

type SelectionOptions<T extends object> = NumericAnnotationOptions<HighlightStyle> & {
  /** Omit to analyze all input observations. */
  data?: Selection<T>;
};

type LocalExtremaOptions<T extends object> = SelectionOptions<T> & {
  /** Minimum prominence in original value units. Defaults to 0. */
  minProminence?: number;
  /** Minimum distance in observations within a series, not pixels or time. Defaults to 1. */
  minDistance?: number;
};

type RankOptions = AnnotationOptions<HighlightStyle> & {
  /** Positive integer; ties retain input order. Select at most n observations. */
  n: number;
};

type ThresholdOptions = NumericAnnotationOptions<
  Omit<HighlightStyle, 'fillOpacity' | 'dimOpacity'>
> & {
  threshold: number;
  /** Emphasize values above or below the threshold. Defaults to above. */
  direction?: 'above' | 'below';
  /** Include values equal to the threshold. Defaults to false. */
  inclusive?: boolean;
};

type AxisRangeOptions = NumericAnnotationOptions<RangeStyle> & {
  /** Numeric bounds are ordered; strings identify time or category boundaries. */
  range: [number, number] | [string, string];
};

type FixedRangeBounds = {
  /** Ordered bounds: inside includes endpoints, outside is strictly beyond them. */
  range: NumericBounds;
};

type RangeHighlightDefinition<T extends object> = {
  g2: SelectionOptions<T> & (FixedRangeBounds | BandOptions);
  table: NumericAnnotationOptions<HighlightStyle> & FixedRangeBounds & { data: TableMapping<T> };
};

type OutlierOptions = NumericAnnotationOptions<HighlightStyle> & {
  /** Positive IQR fence multiplier. Defaults to 1.5. Each series needs at least four finite values. */
  factor?: number;
};

type GroupOptions = AnnotationOptions<HighlightStyle> & {
  /** Select complete named series, not individual observations. */
  data: { group: string } | { group: string }[];
};

/** Charts use their existing mapping; tables require an explicit calculation field. */
type CalculationDefinition<T extends object, Options> = {
  g2: Options & { data?: Selection<T> };
  table: Options & { data: TableMapping<T> };
};

type StatisticOptions<T extends object> = NumericAnnotationOptions<LineStyle> & {
  /** Logical axis before transposition. Defaults to y, or x for categorical scatter. */
  axis?: 'x' | 'y';
  data?: Selection<T>;
};

type QuadrantRegion = 'topRight' | 'topLeft' | 'bottomLeft' | 'bottomRight';

type CrossingOptions<T extends object> = AnnotationOptions<PointStyle> & {
  direction?: 'up' | 'down' | 'both';
  /** Animate the halo by default; false keeps it static. Respects reduced-motion preferences. */
  pulse?: boolean;
} & (
    | { threshold: number; data?: Selection<T>; format?: string }
    | {
        threshold?: never;
        /** Compare the first selected series against the second. */
        data: { series: [AnnotationData<T>, AnnotationData<T>] };
      }
  );

/** Configuration contracts only; chart support and implementations belong to the registry. */
interface AnnotationDefinitions<T extends object> {
  path: {
    g2: PathOptions<T>;
    g6: PathOptions<T> & { data: AnnotationData<T>[] };
  };
  range: { g2: RangeOptions<T> };
  connector: { g2: ConnectorOptions<T>; g6: ConnectorOptions<T> };
  dumbbell: { g2: { label?: never; style?: Omit<LineStyle, keyof LabelStyle> } };
  sideColumns: {
    g2: {
      columns: readonly {
        field: string;
        title?: string;
        align?: 'left' | 'center' | 'right';
        /** Disable for a formatted copy of a value already present in the tooltip. */
        tooltip?: boolean;
      }[];
      label?: never;
      style?: never;
    };
  };
  point: {
    g2: PointOptions<T> & {
      /** Draw dashed guides from the marker to the specified logical axes. */
      dropTo?: ('x' | 'y')[];
    };
    g6: PointOptions<T>;
  };
  text: { g2: TextOptions<T>; g6: TextOptions<T> };
  highlight: {
    g2: AnnotationOptions<HighlightStyle> & { data: Selection<T> };
    g6: AnnotationOptions<HighlightStyle> & { data: Selection<T> };
    table: AnnotationOptions<HighlightStyle> & { data: TableTarget<T> | TableTarget<T>[] };
    summary: AnnotationOptions<HighlightStyle> & { data: { text: string } | { text: string }[] };
  };
  maxX: { g2: SelectionOptions<T> };
  minX: { g2: SelectionOptions<T> };
  maxY: { g2: SelectionOptions<T> };
  minY: { g2: SelectionOptions<T> };
  first: { g2: SelectionOptions<T> };
  last: { g2: SelectionOptions<T> };
  peak: { g2: LocalExtremaOptions<T> };
  valley: { g2: LocalExtremaOptions<T> };
  topN: CalculationDefinition<T, RankOptions>;
  bottomN: CalculationDefinition<T, RankOptions>;
  thresholdHighlight: CalculationDefinition<T, ThresholdOptions>;
  rangeInside: RangeHighlightDefinition<T>;
  rangeOutside: RangeHighlightDefinition<T>;
  outlier: CalculationDefinition<T, OutlierOptions>;
  contribution: {
    /** Selected values are summed and divided by the total of all input observations. */
    g2: NumericAnnotationOptions<HighlightStyle> & { data: Selection<T> };
    table: NumericAnnotationOptions<HighlightStyle> & {
      data: TableMapping<T> & { row: Selection<T> };
    };
  };
  pareto: {
    g2: NumericAnnotationOptions<StrokeStyle> & {
      /** Inclusive cutoff in [0, 1]. The ranked column shares must cover the full total. */
      threshold: number;
    };
  };
  group: { g2: GroupOptions };
  mean: { g2: StatisticOptions<T> };
  median: { g2: StatisticOptions<T> };
  quantile: {
    g2: StatisticOptions<T> & {
      /** Probability in [0, 1], using R-7 linear interpolation. */
      p: number;
    };
  };
  thresholdX: { g2: NumericAnnotationOptions<LineStyle> & { threshold: string | number } };
  thresholdY: {
    g2: NumericAnnotationOptions<LineStyle> & {
      threshold: number;
      /** X-axis endpoints of the line. Omit to span the plot. */
      span?: AxisRangeOptions['range'];
    };
  };
  target: {
    g2: AnnotationOptions<LineStyle> & { axis?: 'x' | 'y' } & (
        | { target: number; data?: never; format?: string }
        | { target?: never; data: AnnotationData<T>[] }
      );
  };
  event: {
    g2: NumericAnnotationOptions<LineStyle> & {
      /** An axis position, a complete coordinate, or a unique observation selector. */
      data: Selection<T>;
      axis?: 'x' | 'y';
    };
  };
  rangeX: { g2: AxisRangeOptions };
  rangeY: { g2: AxisRangeOptions };
  quadrant: {
    g2: NumericAnnotationOptions<RangeStyle> & {
      /** Intersection of the two numeric dividers, using the chart's original axis fields. */
      data: AnnotationData<T>;
      /** Fill only this region. Omit to fill all four regions. */
      highlight?: QuadrantRegion;
      /** Names of the four regions. Defaults describe high/low axis values; label: '' hides all text. */
      labels?: Partial<Record<QuadrantRegion, string>>;
    };
  };
  centroid: {
    g2: AnnotationOptions<PointStyle> & {
      data?: Selection<T>;
      /** Nonnegative weights; omit for the arithmetic center. */
      weight?: keyof T & string;
      /** Animate the halo by default; false keeps it static. Respects reduced-motion preferences. */
      pulse?: boolean;
    };
  };
  trendLine: {
    g2: AnnotationOptions<LineStyle> & {
      /** Fit Y on X with an intercept across visible observations in this scatter panel. */
      method?: 'linear';
    };
  };
  crossing: { g2: CrossingOptions<T> };
}

/** @internal Derive renderer data contracts without maintaining parallel annotation-name lists. */
export type RendererAnnotationOptions<T extends object, R extends string> = {
  [K in keyof AnnotationDefinitions<T>]: { type: K } & AnnotationDefinitions<T>[K][Extract<
    keyof AnnotationDefinitions<T>[K],
    R
  >];
}[keyof AnnotationDefinitions<T>];

/** Shared configuration entry; each view accepts the targets and capabilities meaningful to it. */
export type Annotation<T extends object = Record<string, string | number>> =
  RendererAnnotationOptions<T, string>;

/** Reusable style derived from an annotation type, without widening its supported fields. */
export type AnnotationStyle<Type extends Annotation['type'] = Annotation['type']> = NonNullable<
  Extract<Annotation, { type: Type }>['style']
>;
