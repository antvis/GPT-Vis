import { SDK_AVAILABILITY } from '../sdk-availability';

export const titleOptions = [
  { property: 'title', type: 'optional', valueType: 'string', description: 'Chart title.' },
  {
    property: 'subtitle',
    type: 'optional',
    valueType: 'string',
    description: 'Subtitle shown with the chart title.',
  },
];

export const appearanceOptions = [
  {
    property: 'theme',
    type: 'optional',
    valueType: 'BuiltinThemeName | ThemeSpec',
    description: 'Built-in theme name or custom theme object. Defaults to the constructor theme.',
  },
  { property: 'style', type: 'optional', valueType: 'Object', description: 'Chart style.' },
];

export const axisTitles = [
  { property: 'axisXTitle', type: 'optional', valueType: 'string', description: 'X-axis title.' },
  { property: 'axisYTitle', type: 'optional', valueType: 'string', description: 'Y-axis title.' },
];

export const categoryValueTitles = [
  { ...axisTitles[0], description: 'Category axis title, regardless of orientation.' },
  { ...axisTitles[1], description: 'Value axis title, regardless of orientation.' },
];

export const axisXFormat = {
  property: 'axisXFormat',
  type: 'optional',
  valueType: 'string',
  typeHref: '/docs/charts#number-format',
  description: 'D3 format for numeric X-axis ticks. Does not format category names or dates.',
};

export const axisYFormat = {
  property: 'axisYFormat',
  type: 'optional',
  valueType: 'string',
  typeHref: '/docs/charts#number-format',
  description: 'D3 format for value axis ticks.',
};

export const tooltipOption = {
  property: 'tooltip',
  type: 'optional',
  valueType: '{ format: string }',
  typeHref: '/docs/charts#number-format',
  description: 'D3 number format for tooltip values.',
};

export const miniOption = {
  property: 'mini',
  type: 'optional',
  valueType: 'boolean',
  description: 'Use the built-in mini chart with simplified axis labels.',
  sdkAvailability: SDK_AVAILABILITY.mini,
};

export const annotationsOption = {
  property: 'annotations',
  type: 'optional',
  valueType: 'Annotation[]',
  typeHref: '/docs/annotations',
  description: 'Annotation configurations; see the annotation support matrix and examples.',
};
