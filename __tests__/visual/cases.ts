import assert from 'node:assert/strict';
import { slug, type VisualFixture } from './fixture';

type VisualCase = VisualFixture & { id: string; annotation?: string };

const fixturePath =
  /^\.\/(charts|annotations|annotation)\/([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\/([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\.ts$/;
const hasSemanticSuffix = (name: string, prefix: string) =>
  name.startsWith(`${prefix}-`) && /^[a-z]/.test(name.slice(prefix.length + 1));

export function collectCases(files: Record<string, VisualFixture>): VisualCase[] {
  const ids = new Set<string>();
  return Object.keys(files)
    .sort()
    .map((path) => {
      const match = fixturePath.exec(path);
      assert.ok(match, `Expected a kebab-case fixture directory and filename: ${path}`);
      const [, kind, directory, filename] = match;

      const spec = files[path];
      let id = filename;
      let annotation: string | undefined;
      if (kind === 'charts') {
        assert.equal(spec.chart, directory, `${path} must render a ${directory} chart`);
        assert.ok(
          hasSemanticSuffix(filename, `chart-${directory}`),
          `Expected chart-${directory}-<scenario>: ${path}`,
        );
      } else {
        if (kind === 'annotation') {
          const chartPrefix = `${spec.chart}-`;
          assert.ok(
            directory.startsWith('chart-') && /^[a-z]/.test(directory.slice(6)),
            `Expected an annotation/chart-<annotation> directory: ${path}`,
          );
          annotation = directory.slice('chart-'.length);
          const scenario = filename.slice(chartPrefix.length);
          assert.ok(
            filename.startsWith(chartPrefix) &&
              scenario !== annotation &&
              !scenario.startsWith(`${annotation}-`),
            `Expected ${spec.chart}-<scenario> without repeating the annotation name: ${path}`,
          );
          id = `${kind}/${directory}/${filename}`;
        } else {
          // Existing fixtures keep their flat screenshot IDs.
          annotation = directory;
          const prefix = `annotation-${annotation}`;
          const qualified = `annotation-${spec.chart}-${annotation}`;
          assert.ok(
            hasSemanticSuffix(filename, prefix) ||
              filename === qualified ||
              hasSemanticSuffix(filename, qualified),
            `Expected ${prefix}-<scenario>: ${path}`,
          );
        }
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

export const fixtureFiles = import.meta.glob<VisualFixture>(
  './{charts,annotations,annotation}/**/*.ts',
  { eager: true, import: 'default' },
);
export const visualCases = collectCases(fixtureFiles);
