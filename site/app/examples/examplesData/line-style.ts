import { SDK_AVAILABILITY } from '../sdk-availability';

export const dashedOption = {
  property: 'style.dashed',
  type: 'optional',
  valueType: 'boolean | string[]',
  description: 'Use true for all lines, false for none, or list exact group names to dash.',
  sdkAvailability: SDK_AVAILABILITY.lineDashed,
};
