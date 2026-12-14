import type { ChartType } from '../../src/types/theme';

export type Config = Record<string, unknown> & { type: ChartType };

export type VisualCase = {
  id: string;
  chart: ChartType;
  input: Config | string;
  theme?: 'dark' | 'academy';
  narrow?: boolean;
  wrapper?: boolean;
};

export function fixture(
  id: string,
  input: VisualCase['input'],
  options?: Pick<VisualCase, 'theme' | 'narrow' | 'wrapper'>,
): VisualCase {
  return { id, chart: typeof input === 'string' ? 'summary' : input.type, input, ...options };
}

export function annotated(
  id: string,
  input: Config,
  annotation: Record<string, unknown>,
): VisualCase {
  return fixture(id, { ...input, annotations: [annotation] });
}
