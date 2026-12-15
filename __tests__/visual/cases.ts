import assert from 'node:assert/strict';
import { slug, type VisualCase, type VisualFixture } from './fixture';

export type { VisualCase } from './fixture';

export const SLOTS_PER_SHEET = 6;

function fixtureGroups(kind: 'charts' | 'annotations', files: Record<string, VisualFixture>) {
  const groups = new Map<string, VisualCase[]>();
  // The source filename is also the tile caption and determines its order in the group.
  for (const path of Object.keys(files).sort()) {
    const match =
      /^\.\/(charts|annotations)\/([a-z][a-z0-9-]*)\/([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\.ts$/.exec(
        path,
      );
    assert.ok(
      match && match[1] === kind,
      `Expected a semantic fixture name under ${kind}/<type>: ${path}`,
    );
    const [, , type, id] = match;

    const spec = files[path];
    const prefix = kind === 'charts' ? `chart-${type}` : `annotation-${type}`;
    const hasSemanticSuffix = (prefix: string) =>
      id.startsWith(`${prefix}-`) && /^[a-z]/.test(id.slice(prefix.length + 1));
    // Keep existing chart-qualified annotations' screenshot identifiers stable.
    const qualified = `annotation-${spec.chart}-${type}`;
    assert.ok(
      hasSemanticSuffix(prefix) ||
        (kind === 'annotations' && (id === qualified || hasSemanticSuffix(qualified))),
      `Expected ${prefix}-<semantic>: ${path}`,
    );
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
    cases.push({ id, ...spec });
    groups.set(type, cases);
  }
  return groups;
}

export const chartFiles = import.meta.glob<VisualFixture>('./charts/**/*.ts', {
  eager: true,
  import: 'default',
});
export const annotationFiles = import.meta.glob<VisualFixture>('./annotations/**/*.ts', {
  eager: true,
  import: 'default',
});
export const chartGroups = fixtureGroups('charts', chartFiles);
export const annotationGroups = fixtureGroups('annotations', annotationFiles);

export function paginate(cases: VisualCase[]): [string, VisualCase[]][] {
  const pages: [string, VisualCase[]][] = [];
  for (let i = 0; i < cases.length; i += SLOTS_PER_SHEET) {
    const page = cases.slice(i, i + SLOTS_PER_SHEET);
    pages.push([page[0].id, page]);
  }
  return pages;
}

export const sheets = [...chartGroups.values(), ...annotationGroups.values()].flatMap(paginate);
