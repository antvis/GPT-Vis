import type { Annotation, ChartType, VisualizationTheme } from '../../src/types';

export type AnnotationType = Annotation['type'];
export type Config = Record<string, unknown> & {
  type: ChartType;
  annotations?: ({ type: AnnotationType } & Record<string, unknown>)[];
};

export type VisualCase = {
  id: string;
  chart: ChartType;
  input: Config | string;
  theme?: VisualizationTheme;
  narrow?: boolean;
  wrapper?: boolean;
  tooltipAt?: { x: number; y: number };
};

export const slug = (value: string) =>
  value
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function fixture(
  id: string,
  input: VisualCase['input'],
  options?: Pick<VisualCase, 'theme' | 'narrow' | 'wrapper' | 'tooltipAt'>,
): VisualCase {
  return { id, chart: typeof input === 'string' ? 'summary' : input.type, input, ...options };
}

export function annotated(
  id: string,
  input: Config,
  annotation: NonNullable<Config['annotations']>[number],
): VisualCase {
  return fixture(id, { ...input, annotations: [annotation] });
}
