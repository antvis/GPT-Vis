'use client';

import {
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  ChevronDown,
  Crosshair,
  FileSpreadsheet,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ThemeSpec } from '../../../../src';
import { localizeSample } from '../../lib/i18n';
import { useInView } from '../../lib/use-in-view';
import { usePageVisible, usePrefersReducedMotion } from '../../lib/use-motion-playback';
import { CopyAction } from '../CopyAction';
import { readDemoChartTheme } from '../demo-chart-theme';
import frame from '../generation-demo.module.css';
import { useLocale, useTranslation } from '../I18nProvider';
import { LiveChart } from '../LiveChart';
import Link from '../LocaleLink';
import { cases } from './analysis-cases';
import styles from './analysis.module.css';

const stages = [
  { label: 'Read the data', status: 'Reading the sample data', duration: 2000 },
  { label: 'Find the insight', status: 'AVA · calculation and finding ready', duration: 3600 },
  { label: 'Draw the chart', status: 'GPT-Vis · rendering the result', duration: 1250 },
  { label: 'Mark the finding', status: 'Chart and findings ready', duration: 0 },
] as const;
const lastStage = stages.length - 1;
const drawStage = 2;
const previewRows = 6;

function DataTable({
  headers,
  rows,
  caption,
  focusRow,
}: {
  headers: string[];
  rows: string[][];
  caption: string;
  focusRow?: number;
}) {
  const t = useTranslation();
  return (
    <table className={styles.table}>
      <caption className="sr-only">{t(caption)}</caption>
      <thead>
        <tr>
          {headers.map((name) => (
            <th key={name} scope="col">
              {t(name)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={row.join('|')} data-focus={rowIndex === focusRow || undefined}>
            {row.map((cell, index) => (
              <td key={headers[index]}>{t(cell)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function AnalysisShowcase() {
  const t = useTranslation();
  const locale = useLocale();
  const visible = usePageVisible();
  const reduced = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>({
    once: false,
    threshold: 0.45,
    rootMargin: '0px',
  });
  const [selected, setSelected] = useState(cases[0]);
  const [stage, setStage] = useState<number | null>(null);
  const [playing, setPlaying] = useState(true);
  const [chartSettled, setChartSettled] = useState(false);
  const [chartTheme, setChartTheme] = useState<ThemeSpec>();
  const progress = stage ?? (reduced ? lastStage : 0);
  const reading = progress === 0;
  const drawing = progress >= drawStage;
  const annotated = progress === lastStage;
  const paused = !inView || !visible || !playing;
  const action = annotated ? 'Replay workflow' : playing ? 'Pause' : 'Continue';
  const ActionIcon = annotated ? RotateCcw : playing ? Pause : Play;
  const input = useMemo(() => localizeSample(selected.input, locale), [selected, locale]);
  const plainInput = useMemo(() => ({ ...input, annotations: [] }), [input]);
  const config = JSON.stringify(input, null, 2);
  const markSettled = useCallback(() => setChartSettled(true), []);

  useEffect(() => {
    const request = requestAnimationFrame(() => setChartTheme(readDemoChartTheme()));
    return () => cancelAnimationFrame(request);
  }, []);

  useEffect(() => {
    if (annotated || paused || reduced || (progress === drawStage && !chartSettled)) return;
    const timer = setTimeout(() => setStage(progress + 1), stages[progress].duration);
    return () => clearTimeout(timer);
  }, [annotated, chartSettled, paused, progress, reduced]);

  function run(item = selected) {
    setSelected(item);
    setChartSettled(false);
    setPlaying(true);
    setStage(reduced ? lastStage : 0);
  }

  function seek(index: number) {
    if (index < drawStage || !drawing) setChartSettled(false);
    setStage(index);
    setPlaying(false);
  }

  return (
    <div
      className={`${frame.generation} ${styles.demo}`}
      data-ava-step={progress}
      data-playing={playing}
      data-paused={!inView || !visible}
    >
      <header className={`${frame.appHeader} ${styles.header}`}>
        <span className={frame.appMark}>
          <ChartNoAxesCombined size={16} aria-hidden="true" />
        </span>
        <strong>
          AVA <span>×</span> GPT-Vis
        </strong>
        <span className={frame.demoBadge}>{t('Sample analysis')}</span>
        {!reduced && (
          <button
            type="button"
            title={t(action)}
            aria-label={t(action)}
            onClick={() => (annotated ? run() : setPlaying((value) => !value))}
          >
            <ActionIcon size={16} aria-hidden="true" />
          </button>
        )}
      </header>

      <div className={styles.workspace}>
        <div className={styles.choices} role="group" aria-label={t('Analysis example')}>
          {cases.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected.id === item.id}
              onClick={() => run(item)}
            >
              {t(item.label)}
            </button>
          ))}
        </div>
        <p className={styles.question}>{t(selected.question)}</p>
        <ol className={styles.stages} aria-label={t('Workflow stages')}>
          {stages.map(({ label }, index) => (
            <li key={label}>
              <button
                type="button"
                aria-current={index === progress ? 'step' : undefined}
                onClick={() => seek(index)}
              >
                <span aria-hidden="true">0{index + 1}</span>
                {t(label)}
              </button>
            </li>
          ))}
        </ol>
        <p className="sr-only" role="status">
          {t(stages[progress].status)}
        </p>

        <div className={styles.stage}>
          <div
            className={styles.narration}
            key={`${selected.id}-${reading ? 'source' : 'finding'}`}
          >
            {reading ? (
              <>
                <span className={styles.kicker}>{t('Source file')}</span>
                <p className={styles.filename}>
                  <FileSpreadsheet size={18} aria-hidden="true" /> {selected.file}
                </p>
                <p>{t('AVA reads the sample rows before grouping and summing revenue.')}</p>
              </>
            ) : (
              <>
                <span className={styles.kicker}>{t('AVA finding')}</span>
                <div className={styles.metric}>
                  <strong>{selected.finding[1]}</strong>
                  <span>{t(selected.finding[0])}</span>
                </div>
                <p>{t(selected.answer, selected.values)}</p>
                {annotated && (
                  <p className={styles.annotation}>
                    <Crosshair size={16} aria-hidden="true" />
                    {t(selected.annotationNote)}
                  </p>
                )}
              </>
            )}
          </div>

          <div ref={ref} className={styles.evidence}>
            <div className={styles.evidenceHead}>
              <span>
                {t(reading ? 'Sample source data' : drawing ? selected.title : 'Calculated data')}
              </span>
              <span className={styles.chip} data-annotated={annotated || undefined}>
                {t(
                  reading ? '{count} sample rows' : annotated ? 'Annotated' : selected.chartLabel,
                  { count: selected.source.length },
                )}
              </span>
            </div>
            {drawing ? (
              <div className={styles.chart} key={selected.id}>
                <LiveChart
                  input={annotated ? input : plainInput}
                  translateInput={false}
                  theme={chartTheme}
                  height={248}
                  revealOnReady
                  onPreviewSettled={markSettled}
                  label={t('{name}, sample data in USD', { name: t(selected.title) })}
                />
              </div>
            ) : (
              <div className={styles.tableStage} key={`${selected.id}-${progress}`}>
                <DataTable
                  headers={reading ? selected.sourceHeaders : selected.resultHeaders}
                  rows={reading ? selected.source.slice(0, previewRows) : selected.result}
                  caption={reading ? 'Sample source data' : 'Calculated data'}
                  focusRow={reading ? undefined : selected.focusRow}
                />
                {reading && <span className={styles.scan} aria-hidden="true" />}
                {reading && selected.source.length > previewRows && (
                  <p className={styles.more}>
                    {t('{count} more rows in the source', {
                      count: selected.source.length - previewRows,
                    })}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className={styles.inspection} key={selected.id}>
          <details className={styles.details}>
            <summary>
              {t('Inspect source and query')}
              <ChevronDown size={15} aria-hidden="true" />
            </summary>
            <div className={styles.inspect}>
              <DataTable
                headers={selected.sourceHeaders}
                rows={selected.source}
                caption="Sample source data"
              />
              <pre tabIndex={0} aria-label={t('Illustrative analysis query')}>
                <code>{selected.query}</code>
              </pre>
            </div>
          </details>
          <details className={styles.details}>
            <summary>
              {t('View chart JSON')}
              <ChevronDown size={15} aria-hidden="true" />
            </summary>
            <div className={styles.inspect}>
              <CopyAction text={config} label="Copy chart JSON" />
              <pre tabIndex={0} aria-label={t('GPT-Vis chart configuration')}>
                <code>{config}</code>
              </pre>
            </div>
          </details>
        </div>
      </div>

      <footer className={styles.footer}>
        <Link className="site-text-link" href="/docs/integrations/ecosystem#ava">
          {t('Integration guide')} <ArrowRight size={14} aria-hidden="true" />
        </Link>
        <a
          className="site-text-link"
          href="https://ava.antv.vision/ai/"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('Try AVA')} <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </footer>
    </div>
  );
}
