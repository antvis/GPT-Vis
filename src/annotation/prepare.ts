import type { DataLabelConfig, TooltipConfig } from '../types';
import type { Annotation } from '../types/annotation';
import type { ChartType } from '../types/theme';
import { getAnnotationValueFormat } from './registry';

type ChartConfig = {
  annotations?: readonly Pick<Annotation, 'type'>[];
  axisYFormat?: string;
  label?: DataLabelConfig;
  tooltip?: boolean | TooltipConfig;
};

/** Apply registered defaults before the renderer constructs any component options. */
export function withAnnotationDefaults<T extends ChartConfig, Args extends unknown[]>(
  chartType: ChartType,
  render: (config: T, ...args: Args) => void,
) {
  return (config: T, ...args: Args) => {
    const { annotations, axisYFormat, label, tooltip } = config;
    const format = annotations && getAnnotationValueFormat(chartType, annotations);
    if (!format) return render(config, ...args);
    render(
      {
        ...config,
        axisYFormat: axisYFormat ?? format,
        label: label === undefined || label === true ? { format } : label,
        tooltip: tooltip === undefined || tooltip === true ? { format } : tooltip,
      },
      ...args,
    );
  };
}
