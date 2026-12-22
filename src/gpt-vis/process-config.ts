import { isVisSyntax, parse } from '../syntax/parser';
import { prepareConcat, type ConcatConfig } from '../vis/concat';
import { prepareFacet, type FacetConfig } from '../vis/facet';
import type { GPTVisConfig } from './index';
import type { PreparedPanels } from './panel-config';

type RenderInput = string | GPTVisConfig | Record<string, unknown>;

interface ProcessedConfig {
  type: string;
  chartConfig: RenderInput | PreparedPanels;
  isPanel: boolean;
  /** Original DSL lets streaming renderers distinguish an unfinished final row. */
  syntax?: string;
}

type PanelProcessor = (config: unknown, locale?: string) => PreparedPanels;
const panelProcessors: Record<string, PanelProcessor> = {
  concat: (config) => prepareConcat(config as ConcatConfig),
  facet: (config, locale) => prepareFacet(config as FacetConfig, locale),
};

export function processConfig(input: RenderInput, locale?: string): ProcessedConfig {
  if (typeof input === 'string' && !isVisSyntax(input)) {
    return { type: 'summary', chartConfig: input, isPanel: false };
  }

  const chartConfig = typeof input === 'string' ? parse(input) : input;
  const { type } = chartConfig;
  if (typeof type !== 'string' || !type) {
    throw new Error(
      'Chart type is required. Please provide a "type" field in the config object or use syntax string starting with "vis [type]".',
    );
  }

  if (!Object.hasOwn(panelProcessors, type)) {
    return {
      type,
      chartConfig,
      isPanel: false,
      syntax: typeof input === 'string' ? input : undefined,
    };
  }
  if (typeof input === 'string')
    throw new Error(`Chart type "${type}" requires a JSON config object.`);
  return { type, chartConfig: panelProcessors[type](input, locale), isPanel: true };
}
