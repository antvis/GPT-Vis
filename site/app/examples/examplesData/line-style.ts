import { SDK_AVAILABILITY } from '../sdk-availability';

export const lineTypePreview = { sdkCapabilities: ['lineType'], dsl: undefined } as const;

export const seriesLineTypeOption = {
  property: 'style.series[name].line.type',
  type: 'optional',
  valueType: 'solid | dashed | dotted',
  description:
    'Match the exact group name to set the line pattern for one series. Other series keep the default. JSON only.',
  sdkAvailability: SDK_AVAILABILITY.lineType,
};
