import type { getTranslator } from '../lib/i18n';

export type SdkAvailability = 'unreleased' | `${number}.${number}.${number}`;
const CONTINUOUS_HISTOGRAM_SDK = '1.6.1';

export const SDK_AVAILABILITY = {
  mini: 'unreleased',
  trendLine: 'unreleased',
  panels: '1.6.1',
  bullet: '1.6.1',
  dumbbell: '1.6.1',
  sideColumns: '1.6.1',
  sideColumnAlign: 'unreleased',
  lineType: 'unreleased',
  radarZero: 'unreleased',
  histogramBin: CONTINUOUS_HISTOGRAM_SDK,
  histogramBinColor: CONTINUOUS_HISTOGRAM_SDK,
  histogramSeparateZero: CONTINUOUS_HISTOGRAM_SDK,
  histogramAnnotations: CONTINUOUS_HISTOGRAM_SDK,
  heatmap: '1.6.0',
  scatterSize: '1.6.0',
  scatterLabels: '1.6.1',
  pareto: '1.6.0',
  lastObservation: '1.6.0',
  bandRanges: '1.6.0',
  rangeHighlight: 'unreleased',
  thresholdYSpan: '1.6.0',
  quadrantHighlight: '1.6.0',
  eventAnchors: '1.6.0',
  pointDropTo: '1.6.0',
} as const satisfies Record<string, SdkAvailability>;

export type SdkCapability = keyof typeof SDK_AVAILABILITY;

/** The newest requirement determines the minimum SDK for the whole example. */
export function requiredSdkAvailability(
  ...capabilities: (SdkCapability | undefined)[]
): SdkAvailability | undefined {
  let latest: Exclude<SdkAvailability, 'unreleased'> | undefined;
  for (const capability of capabilities) {
    if (capability === undefined) continue;
    // A release can temporarily leave the catalog without any preview entries.
    const version = SDK_AVAILABILITY[capability] as SdkAvailability;
    if (version === 'unreleased') return version;
    if (!latest || version.localeCompare(latest, 'en', { numeric: true }) > 0) latest = version;
  }
  return latest;
}

export function sdkAvailabilityLabel(
  availability: SdkAvailability,
  t: ReturnType<typeof getTranslator>,
) {
  return availability === 'unreleased'
    ? t('Source preview · Not yet released in the SDK')
    : t('Supported since GPT-Vis {version}', { version: availability });
}
