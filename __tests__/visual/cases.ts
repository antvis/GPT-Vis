import assert from 'node:assert/strict';
import { slug, type VisualFixture } from './fixture';

type VisualCase = VisualFixture & { id: string; annotation?: string };

const fixturePath =
  /^\.\/(charts|annotations)\/([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\/([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\.ts$/;
const hasSemanticSuffix = (name: string, prefix: string) =>
  name.startsWith(`${prefix}-`) && /^[a-z]/.test(name.slice(prefix.length + 1));

export function collectCases(files: Record<string, VisualFixture>): VisualCase[] {
  const ids = new Set<string>();
  return Object.keys(files)
    .sort()
    .map((path) => {
      const match = fixturePath.exec(path);
      assert.ok(
        match,
        `Expected charts/<chart>/<fixture>.ts or annotations/<annotation>/<fixture>.ts in kebab-case: ${path}`,
      );
      const [, kind, directory, id] = match;

      const spec = files[path];
      const annotation = kind === 'annotations' ? directory : undefined;
      if (!annotation) {
        assert.equal(spec.chart, directory, `${path} must render a ${directory} chart`);
        assert.ok(
          hasSemanticSuffix(id, `chart-${directory}`),
          `Expected chart-${directory}-<scenario>: ${path}`,
        );
      } else {
        const prefix = `annotation-${annotation}`;
        assert.ok(
          hasSemanticSuffix(id, prefix) && id !== `${prefix}-${spec.chart}`,
          `Expected ${prefix}-<scenario>: ${path}`,
        );
        const annotations = typeof spec.input === 'string' ? undefined : spec.input.annotations;
        assert.ok(
          annotations?.length && annotations.every(({ type }) => slug(type) === annotation),
          `${path} must contain ${annotation} annotations only`,
        );
      }
      assert.ok(!ids.has(id), `Duplicate screenshot ID ${id}: ${path}`);
      ids.add(id);
      return { ...spec, id, annotation };
    });
}

export const fixtureFiles = import.meta.glob<VisualFixture>('./{charts,annotations}/**/*.ts', {
  eager: true,
  import: 'default',
});
export const visualCases = collectCases(fixtureFiles);
