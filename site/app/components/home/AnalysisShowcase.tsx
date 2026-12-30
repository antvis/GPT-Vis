'use client';

import { ArrowRight, ArrowUpRight, BookOpen, ChevronDown, CodeXml } from 'lucide-react';
import { useMemo, useState } from 'react';
import { chartIcons } from '../../examples/exampleIcons';
import { CopyAction } from '../CopyAction';
import { useTranslation } from '../I18nProvider';
import { LiveChart } from '../LiveChart';
import Link from '../LocaleLink';
import type { AnalysisCase } from './analysis-cases';
import styles from './analysis.module.css';

export function AnalysisShowcase({ examples }: { examples: AnalysisCase[] }) {
  const t = useTranslation();
  const [index, setIndex] = useState(0);
  const example = examples[index];

  return (
    <div className={styles.demo} data-plot={example.chart.type}>
      <div className={styles.choices} role="group" aria-label={t('Analysis by topic')}>
        {examples.map(({ id, chart, topic }, i) => {
          const Icon = chartIcons[chart.type === 'heatmap' ? 'heatmap' : `${chart.type}-chart`];
          return (
            <button type="button" key={id} aria-pressed={index === i} onClick={() => setIndex(i)}>
              <Icon size={18} aria-hidden="true" />
              {topic}
            </button>
          );
        })}
      </div>
      <AnalysisExample key={example.id} example={example} />
    </div>
  );
}

function AnalysisExample({ example }: { example: AnalysisCase }) {
  const t = useTranslation();
  const { chart, layers, question, finding, href, value, caption } = example;
  const waterfall = chart.type === 'waterfall';
  const controls = waterfall ? [{ label: t('Values') }] : layers;
  const heading = waterfall ? t('Waterfall') : t('Analysis annotations');
  const [visible, setVisible] = useState(() => controls.map(() => true));
  const input = useMemo(
    () =>
      waterfall
        ? { ...chart, label: visible[0] }
        : {
            ...chart,
            annotations: layers
              .filter((_, i) => visible[i])
              .map(({ marks }) => marks)
              .flat(),
          },
    [chart, layers, visible, waterfall],
  );
  const sideColumns =
    'annotations' in input && input.annotations.find((m) => m.type === 'sideColumns');
  const config = JSON.stringify(input, null, 2);

  return (
    <>
      <div className={styles.workspace}>
        <div className={styles.finding} aria-live="polite">
          <p className={styles.kicker}>
            AVA <span>/</span> {example.title}
          </p>
          <h3>{question}</h3>
          <p className={styles.metric}>
            <strong>{value}</strong>
            {caption}
          </p>
          <p className={styles.reason}>{finding}</p>
          <Link href={href} className={styles.more}>
            {t('View analysis')} <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className={styles.visual}>
          <div className={styles.layers} role="group" aria-label={heading}>
            <span className={styles.kicker}>
              GPT-Vis <span>/</span> {heading}
            </span>
            <div className={styles.toggles}>
              {controls.map(({ label }, i) => (
                <label key={label}>
                  <input
                    type="checkbox"
                    checked={visible[i]}
                    onChange={() =>
                      setVisible((previous) => previous.map((on, j) => (i === j ? !on : on)))
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
          <LiveChart
            input={input}
            label={question}
            height={300}
            translateInput={false}
            revealOnReady
          />
          {sideColumns && (chart.type === 'bar' || chart.type === 'bullet') && (
            <table className={styles.sideValues} aria-label={example.title}>
              <thead>
                <tr>
                  <td />
                  {sideColumns.columns.map(({ field, title }) => (
                    <th scope="col" key={field}>
                      {title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chart.data.map((row: Record<string, string | number | number[]>) => (
                  <tr key={String(row.category)}>
                    <th scope="row">{row.category}</th>
                    {sideColumns.columns.map(({ field }) => (
                      <td key={field}>{row[field]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
      <footer className={styles.footer}>
        <div className={styles.resources}>
          <Link href="/docs/integrations/ecosystem#ava">
            <BookOpen size={15} aria-hidden="true" /> {t('Integration guide')}
          </Link>
          <a href="https://ava.antv.vision/ai/" target="_blank" rel="noopener noreferrer">
            {t('Try AVA')} <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
        <details className={styles.details}>
          <summary>
            <CodeXml size={16} aria-hidden="true" /> {t('View chart JSON')}{' '}
            <ChevronDown size={14} aria-hidden="true" />
          </summary>
          <div className={styles.inspect}>
            <CopyAction key={visible.join()} text={config} label="Copy chart JSON" />
            <pre tabIndex={0} aria-label={t('GPT-Vis chart configuration')}>
              <code>{config}</code>
            </pre>
          </div>
        </details>
      </footer>
    </>
  );
}
