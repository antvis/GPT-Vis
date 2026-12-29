import type { Annotation, ChartType, VisualizationTheme } from '../../src/types';

export type AnnotationType = Annotation['type'];
export type Config = Record<string, unknown> & {
  type: ChartType;
  annotations?: ({ type: AnnotationType } & Record<string, unknown>)[];
};

export type VisualFixture = {
  chart: ChartType;
  input: Config | string;
  theme?: VisualizationTheme;
  locale?: string;
  narrow?: boolean;
  viewport?: { width: number; height: number };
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
  input: VisualFixture['input'],
  options?: Pick<
    VisualFixture,
    'theme' | 'locale' | 'narrow' | 'viewport' | 'wrapper' | 'tooltipAt'
  >,
): VisualFixture {
  return { chart: typeof input === 'string' ? 'summary' : input.type, input, ...options };
}

export function annotated(
  input: Config,
  annotation: NonNullable<Config['annotations']>[number],
): VisualFixture {
  return fixture({ ...input, annotations: [annotation] });
}
