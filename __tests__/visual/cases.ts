import { annotationCases, annotationFixtures } from './annotation-cases';
import { chartCases, chartFixtures } from './chart-cases';
import { slug, type VisualCase } from './fixture';

export type { VisualCase } from './fixture';

export const SLOTS_PER_SHEET = 6;
export const standalone = [...chartFixtures, ...annotationFixtures];
export const chartGroups = chartCases();
export const annotationGroups = annotationCases();

export function paginate(name: string, cases: VisualCase[]): [string, VisualCase[]][] {
  const pages: [string, VisualCase[]][] = [];
  for (let i = 0; i < cases.length; i += SLOTS_PER_SHEET) {
    const number = String(pages.length + 1).padStart(2, '0');
    pages.push([i ? `${name}-${number}` : name, cases.slice(i, i + SLOTS_PER_SHEET)]);
  }
  return pages;
}

export const sheets = [
  ...[...chartGroups].flatMap(([chart, cases]) => paginate(chart, cases)),
  ...[...annotationGroups].flatMap(([type, cases]) => paginate(`annotation-${slug(type)}`, cases)),
];
