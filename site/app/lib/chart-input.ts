import type { ThemeSpec } from '../../../src';
import { isVisSyntax, parse } from '../../../src/syntax';

/** Pass appearance through render(), so changing a theme keeps the GPTVis instance. */
export function withChartTheme(input: string | Record<string, unknown>, theme?: ThemeSpec) {
  if (!theme) return input;
  const config =
    typeof input === 'string'
      ? isVisSyntax(input)
        ? parse(input)
        : { type: 'summary', text: input }
      : input;
  return { ...config, theme: config.theme ?? theme };
}
