import assert from 'node:assert/strict';
import { slug, type VisualCase } from './fixture';

export type { VisualCase } from './fixture';

export const SLOTS_PER_SHEET = 6;

function fixtureGroups(kind: 'charts' | 'annotations', files: Record<string, VisualCase>) {
  const groups = new Map<string, VisualCase[]>();
  const slots = new Set<string>();
  // Numbered filenames preserve comparison order. Appending a file keeps existing tiles in place.
  for (const path of Object.keys(files).sort()) {
    const match = /^\.\/(charts|annotations)\/([a-z][a-z0-9-]*)\/(\d{2})-[a-z0-9-]+\.ts$/.exec(
      path,
    );
    assert.ok(match && match[1] === kind, `Expected ${kind}/<type>/NN-example.ts: ${path}`);
    const [, , type, number] = match;
    const slot = `${type}/${number}`;
    assert.ok(!slots.has(slot), `Duplicate VisualCI slot: ${kind}/${slot}`);
    slots.add(slot);

    const spec = files[path];
    if (kind === 'charts') {
      assert.equal(spec.chart, type, `${path} must render a ${type} chart`);
    } else {
      const annotations = typeof spec.input === 'string' ? undefined : spec.input.annotations;
      assert.ok(
        annotations?.length && annotations.every((annotation) => slug(annotation.type) === type),
        `${path} must contain ${type} annotations only`,
      );
    }
    const cases = groups.get(type) ?? [];
    cases.push(spec);
    groups.set(type, cases);
  }
  return groups;
}

export const chartFiles = import.meta.glob<VisualCase>('./charts/**/*.ts', {
  eager: true,
  import: 'default',
});
export const annotationFiles = import.meta.glob<VisualCase>('./annotations/**/*.ts', {
  eager: true,
  import: 'default',
});
export const chartGroups = fixtureGroups('charts', chartFiles);
export const annotationGroups = fixtureGroups('annotations', annotationFiles);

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
  ...[...annotationGroups].flatMap(([type, cases]) => paginate(`annotation-${type}`, cases)),
];
