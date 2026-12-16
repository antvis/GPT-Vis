import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { expect, it } from 'vitest';

const declarations = resolve('dist/esm/index.d.ts');

it.skipIf(!existsSync(declarations))(
  'accepts typed configs through the published entry points',
  () => {
    // Check the emitted declaration rather than resolving the project source via tsconfig paths.
    const entry = resolve('gpt-vis-consumer.ts');
    const source = `
    import { Bullet, type GPTVis, type Scatter, type ScatterConfig, type ScatterDataItem,
      type BarConfig, type LineConfig, type BulletConfig } from './dist/esm';

    function forward<T extends ScatterDataItem>(chart: ReturnType<typeof Scatter>, config: ScatterConfig<T>) {
      chart.render(config);
    }

    function renderTyped(chart: GPTVis, bar: BarConfig, line: LineConfig, bullet: BulletConfig,
      scatter: ScatterConfig<ScatterDataItem<string>>) {
      chart.render(bar);
      chart.render(line);
      chart.render(bullet);
      chart.render(scatter);
    }

    const bullet = Bullet({ container: '#chart' });
    bullet.render({ data: [{ category: 'Chengdu', measures: [28], targets: [36] }] });
    bullet.destroy();

    const categorical: ScatterConfig<ScatterDataItem<string> & { change: string }> = {
      type: 'scatter',
      data: [{ x: 0.28, y: 'Chengdu', label: 'Before', change: '+8 pp' }],
      label: true,
      annotations: [{ type: 'sideColumns', columns: [{ field: 'change', title: 'Change' }] }],
    };
    const numeric: ScatterConfig = {
      type: 'scatter',
      data: [{ x: 6, y: 35, label: 0.082 }],
      label: { format: '.1%' },
    };
    const legacy: ScatterConfig<ScatterDataItem<string>> = {
      data: [{ x: 1, y: 'A' }],
      // @ts-expect-error A row supplies its label directly.
      label: { field: 'note' },
      // @ts-expect-error Side columns do not expose a fields alias.
      annotations: [{ type: 'sideColumns', fields: [{ field: 'change' }] }],
    };
  `;
    const options: ts.CompilerOptions = {
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      target: ts.ScriptTarget.ES2022,
      noEmit: true,
      skipLibCheck: true,
      strict: true,
      types: [],
    };
    const host = ts.createCompilerHost(options);
    const readFile = host.readFile.bind(host);
    host.readFile = (file) => (file === entry ? source : readFile(file));
    const diagnostics = ts.getPreEmitDiagnostics(ts.createProgram([entry], options, host));
    expect(
      diagnostics.map((diagnostic) =>
        ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'),
      ),
    ).toEqual([]);
  },
);
