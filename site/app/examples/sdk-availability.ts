import type { getTranslator } from '../lib/i18n';

export type SdkAvailability = 'unreleased' | `${number}.${number}.${number}`;
export const HISTOGRAM_OPTIONS_SDK = 'unreleased' as const;

function isConfig(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** SDK availability for the capabilities used by the example, not for the page as a whole. */
export function exampleSdkAvailability(
  config?: Record<string, unknown>,
): SdkAvailability | undefined {
  if (!config) return;
  const { type, data } = config;
  const annotations = Array.isArray(config.annotations) ? config.annotations.filter(isConfig) : [];

  if (
    type === 'histogram' &&
    (config.bin !== undefined ||
      config.binColor !== undefined ||
      config.separateZero === true ||
      annotations.some((annotation) => annotation.type === 'thresholdX'))
  )
    return HISTOGRAM_OPTIONS_SDK;

  if (
    type === 'heatmap' ||
    (type === 'scatter' &&
      Array.isArray(data) &&
      data.some((row) => isConfig(row) && row.size !== undefined)) ||
    annotations.some(({ type: annotation, range, ...options }) => {
      switch (annotation) {
        case 'pareto':
          return true;
        case 'quadrant':
          return options.highlight !== undefined;
        case 'thresholdY':
          return options.span !== undefined;
        case 'point':
          return options.dropTo !== undefined;
        case 'range':
        case 'rangeInside':
        case 'rangeOutside':
          return type === 'line' && Array.isArray(range) && Array.isArray(range[0]);
        case 'last':
          return options.data === undefined;
        case 'event': {
          const targets = Array.isArray(options.data) ? options.data : [options.data];
          return (
            type === 'line' ||
            type === 'area' ||
            targets.some((target) => isConfig(target) && Object.keys(target).length > 1)
          );
        }
        default:
          return false;
      }
    })
  )
    return '1.6.0';
}

export function sdkAvailabilityLabel(
  availability: SdkAvailability,
  t: ReturnType<typeof getTranslator>,
) {
  return availability === 'unreleased'
    ? t('Source preview · Not yet released in the SDK')
    : t('Supported since GPT-Vis {version}', { version: availability });
}
