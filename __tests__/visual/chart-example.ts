import assert from 'node:assert/strict';
import { groupedExamplesData } from '../../site/app/examples/examplesData';
import type { ChartType, ThemeSpec } from '../../src/types';
import type { Config } from './fixture';

const gallery = groupedExamplesData.flatMap(({ charts }) => charts);

/** Reuse the website's sample data; each VisualCI fixture defines one screenshot. */
export function chartExample(chart: ChartType, title?: string): Config {
  const entry = gallery.find(({ galleryJson }) => galleryJson.type === chart);
  assert.ok(entry, `Missing VisualCI gallery chart: ${chart}`);
  const json =
    title === undefined
      ? entry.galleryJson
      : entry.examples.find((item) => item.title === title)?.json;
  assert.ok(json, `Missing VisualCI gallery example: ${chart}/${title}`);
  assert.equal(json.type, chart);
  if ('content' in json && chart === 'summary') {
    const { content, ...config } = json;
    return { ...config, type: chart, text: content };
  }
  return json as Config;
}

export const customTheme: ThemeSpec = {
  id: 'visual-custom',
  label: 'Visual custom',
  baseTheme: 'academy',
  tokens: {
    colorBackground: '#eef7f4',
    colorText: '#173148',
    category10: ['#177968', '#bc446f', '#5168b2'],
    radius: 4,
  },
  charts: {
    line: { style: { mark: { line: { lineWidth: 4 } } } },
    table: { style: { table: { header: { backgroundColor: '#c6e6dc' } } } },
  },
};
