import { SDK_AVAILABILITY } from '../sdk-availability';

export const lineTypePreview = { sdkCapabilities: ['lineType'], dsl: undefined } as const;

export const lineTypeOption = {
  property: 'style.mark.line.type',
  type: 'optional',
  valueType: 'solid | dashed | dotted',
  description: 'Set the default pattern for data lines or outlines. JSON only.',
  sdkAvailability: SDK_AVAILABILITY.lineType,
};

export const seriesLineTypeOptions = [
  lineTypeOption,
  {
    ...lineTypeOption,
    property: 'style.series[name].line.type',
    description: 'Override the line pattern by exact group name. Other series inherit the default.',
  },
];
