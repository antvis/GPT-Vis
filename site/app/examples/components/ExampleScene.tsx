import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { ChartPreview } from '../../components/ChartPreview';
import { useTranslation } from '../../components/I18nProvider';

type Metric = { label: string; value: string; change: number };

// The primary chart stays in the example's code panel and download control.
export type Scene =
  | (Metric & {
      id: string;
      type: 'metric';
      period: string;
      comparison: string;
      layout: 'inline' | 'below';
    })
  | {
      id: string;
      type: 'table';
      caption: string;
      columns: readonly [string, string, string, string];
      first: Metric;
      rows: readonly (Metric & { json: Record<string, unknown>; dsl?: string })[];
    };

function Change({ change }: { change: number }) {
  if (change === 0) return <span>0.0%</span>;
  const Arrow = change > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={`inline-flex items-center font-medium ${change > 0 ? 'text-emerald-700' : 'text-rose-700'}`}
    >
      <Arrow className="size-4" aria-hidden="true" />
      <span className="sr-only">{change > 0 ? '+' : '-'}</span>
      {Math.abs(change).toFixed(1)}%
    </span>
  );
}

export function ExampleScene({
  scene,
  chartId,
  codeFormat,
  children,
}: {
  scene: Scene;
  chartId: string;
  codeFormat: 'json' | 'dsl';
  children: ReactNode;
}) {
  const t = useTranslation();
  if (scene.type === 'table') {
    const rows = [
      { ...scene.first, chart: children },
      ...scene.rows.map(({ json, dsl, ...metric }, index) => ({
        ...metric,
        chart: (
          <ChartPreview
            deferUntilVisible
            json={json}
            dsl={dsl}
            chartId={`${chartId}-${index + 1}`}
            codeFormat={codeFormat}
            className="h-full min-h-0"
          />
        ),
      })),
    ];
    return (
      <table className="example-scene-table" aria-label={t(scene.caption)}>
        <thead>
          <tr>
            {scene.columns.map((label) => (
              <th key={label} scope="col">
                {t(label)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ label, value, change, chart }) => (
            <tr key={label}>
              <th scope="row">{t(label)}</th>
              <td className="font-semibold">{value}</td>
              <td>
                <Change change={change} />
              </td>
              <td>
                <div className="h-20">{chart}</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  const inline = scene.layout === 'inline';
  return (
    <div className="example-scene-metric">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">{t(scene.label)}</span>
        <span className="text-xs text-(--site-muted)">{scene.period}</span>
      </div>
      <div className={inline ? 'flex items-center gap-4' : 'mt-1'}>
        <div className={inline ? 'shrink-0' : 'mb-3 flex items-center gap-4'}>
          <strong className="block text-[32px] leading-tight font-semibold">{scene.value}</strong>
          <div className="flex items-center gap-1 text-xs text-(--site-muted)">
            <Change change={scene.change} />
            {t(scene.comparison)}
          </div>
        </div>
        <div className={inline ? 'h-24 min-w-0 flex-1' : 'h-32'}>{children}</div>
      </div>
    </div>
  );
}
