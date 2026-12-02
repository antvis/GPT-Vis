'use client';

import { useChat } from '@ai-sdk/react';
import {
  ArrowUp,
  ArrowUpRight,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  Code2,
  Database,
  FileSpreadsheet,
  LoaderCircle,
  RotateCcw,
  Square,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ThemeSpec } from '../../../src';
import { useInView } from '../lib/use-in-view';
import { usePageVisible, usePrefersReducedMotion } from '../lib/use-motion-playback';
import { createDemoTransport, DEMO_SCENARIOS, type DemoMessage } from './agent-demo-transport';
import { readDemoChartTheme } from './demo-chart-theme';
import styles from './generation-demo.module.css';
import { useTranslation } from './I18nProvider';
import { LiveChart } from './LiveChart';

export function GenerationDemo() {
  const t = useTranslation();
  const visible = usePageVisible();
  const reduced = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>({ once: false, threshold: 0.15 });
  const [scenario, setScenario] = useState(0);
  const [chartTheme, setChartTheme] = useState<ThemeSpec>();
  const started = useRef(false);
  const viewport = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const transport = useMemo(() => createDemoTransport(t), [t]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setChartTheme(readDemoChartTheme()));
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    transport.setPlayback({ active: inView && visible, reduced });
  }, [transport, inView, visible, reduced]);
  const { messages, sendMessage, setMessages, stop, status, error, clearError } =
    useChat<DemoMessage>({ transport });
  const busy = status === 'streaming' || status === 'submitted';
  const assistant = [...messages].reverse().find((message) => message.role === 'assistant');
  const chart = assistant?.parts.find((part) => part.type === 'data-chart');
  const count = chart?.data.count ?? 0;
  const done = Boolean(assistant?.metadata?.complete) && !busy;

  useEffect(() => {
    if (!inView || !visible || started.current) return;
    started.current = true;
    void sendMessage({ text: t(DEMO_SCENARIOS[0].prompt) }, { body: { scenario: 0 } });
  }, [inView, visible, sendMessage, t]);

  useEffect(() => {
    const panel = viewport.current;
    if (panel && follow.current && inView && visible) panel.scrollTop = panel.scrollHeight;
  }, [messages, inView, visible]);

  useEffect(
    () => () => {
      void stop();
    },
    [stop],
  );

  async function run(index = scenario) {
    if (busy) return;
    started.current = true;
    setScenario(index);
    follow.current = true;
    clearError();
    setMessages([]);
    await sendMessage({ text: t(DEMO_SCENARIOS[index].prompt) }, { body: { scenario: index } });
  }

  return (
    <div
      ref={ref}
      className={styles.generation}
      data-agent-status={status}
      data-stream-progress={count}
      data-paused={!inView || !visible}
    >
      <header className={styles.appHeader}>
        <span className={styles.appMark}>
          <ChartNoAxesCombined size={18} aria-hidden="true" />
        </span>
        <strong>
          GPT-Vis <span>/ {t('Data analyst')}</span>
        </strong>
        <span className={styles.demoBadge}>
          <i />
          {busy ? t('Working…') : t('Ready to explore')}
        </span>
        <button
          type="button"
          onClick={() => void run()}
          disabled={busy}
          aria-label={t('Replay conversation')}
          title={t('Replay conversation')}
        >
          <RotateCcw size={16} aria-hidden="true" />
        </button>
      </header>
      <div className={styles.workspace}>
        <aside className={styles.sidebar} aria-label={t('Agent workspace')}>
          <p>{t('WORKSPACE')}</p>
          <div className={styles.file}>
            <span className={styles.fileIcon}>
              <FileSpreadsheet size={19} aria-hidden="true" />
            </span>
            <span>
              revenue.csv<small>{t('6 rows · Jan–Jun')}</small>
            </span>
          </div>
          <p>{t('CONNECTED TOOLS')}</p>
          <span className={styles.connection}>
            <Database size={14} aria-hidden="true" /> query_data{' '}
            <Check size={12} aria-hidden="true" />
          </span>
          <span className={styles.connection}>
            <ChartNoAxesCombined size={14} aria-hidden="true" /> render_chart{' '}
            <Check size={12} aria-hidden="true" />
          </span>
          <div className={styles.sdkNote}>
            <span /> AI SDK <span>×</span> GPT-Vis<small>{t('Messages → tools → charts')}</small>
          </div>
        </aside>
        <div className={styles.chat}>
          <div
            className={styles.conversation}
            ref={viewport}
            tabIndex={0}
            aria-label={t('Agent conversation')}
            onScroll={(event) => {
              const el = event.currentTarget;
              follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
            }}
          >
            <p className={styles.conversationLabel}>
              {t('Revenue analysis')} <span>{t('New conversation')}</span>
            </p>
            {messages.length === 0 && (
              <p className={styles.placeholder}>
                {t('Ask a question. Watch the answer take shape.')}
              </p>
            )}
            {messages.map((message) =>
              message.role === 'user' ? (
                <div key={message.id} className={styles.userMessage}>
                  <span>{t('You')}</span>
                  <p>
                    {message.parts
                      .filter((part) => part.type === 'text')
                      .map((part) => part.text)
                      .join('')}
                  </p>
                </div>
              ) : (
                <div key={message.id} className={styles.assistantMessage}>
                  <div className={styles.assistantName}>
                    <span>
                      <ChartNoAxesCombined size={15} aria-hidden="true" />
                    </span>
                    GPT-Vis <small>{t('Agent')}</small>
                  </div>
                  <div className={styles.messageBody}>
                    {message.parts.map((part, index) => {
                      if (part.type === 'text')
                        return (
                          <p
                            key={index}
                            className={styles.answer}
                            data-streaming={part.state === 'streaming'}
                          >
                            {part.text}
                          </p>
                        );
                      if (part.type === 'dynamic-tool')
                        return (
                          <details key={part.toolCallId} className={styles.tool}>
                            <summary>
                              {part.state === 'output-available' ? (
                                <Check size={14} aria-hidden="true" />
                              ) : (
                                <LoaderCircle
                                  size={14}
                                  className={styles.spinner}
                                  aria-hidden="true"
                                />
                              )}
                              <span>
                                {part.toolName === 'query_data'
                                  ? t('Read revenue.csv')
                                  : t('Render the chart')}
                              </span>
                              <code>{part.toolName}</code>
                              <ChevronDown size={13} aria-hidden="true" />
                            </summary>
                            <pre>
                              {JSON.stringify(
                                part.state === 'output-available' ? part.output : part.input,
                                null,
                                2,
                              )}
                            </pre>
                          </details>
                        );
                      if (part.type === 'data-chart')
                        return (
                          <div key={part.id} className={styles.chartCard}>
                            <div className={styles.chartToolbar}>
                              <span>
                                <ChartNoAxesCombined size={14} aria-hidden="true" />
                                {t('First-half revenue')}
                              </span>
                              <span className={styles.chartState}>
                                <i data-done={part.data.count === 6} />
                                {part.data.count} / 6
                              </span>
                            </div>
                            <div className={styles.chartMetrics}>
                              <div>
                                <p>{t('Total revenue')}</p>
                                <strong>
                                  ${part.data.total}
                                  <small>k</small>
                                </strong>
                              </div>
                              <div className={styles.growthMetric}>
                                <span>
                                  <ArrowUpRight size={14} aria-hidden="true" />+{part.data.change}%
                                </span>
                                <p>{t('vs. January')}</p>
                              </div>
                            </div>
                            <LiveChart
                              input={part.data.input}
                              theme={chartTheme}
                              height={240}
                              revealOnReady
                              label={t(
                                'Revenue increasing from 18 thousand in January to 72 thousand in June',
                              )}
                            />
                            <details className={styles.source}>
                              <summary>
                                <Code2 size={13} aria-hidden="true" />
                                {t('View streamed chart syntax')}
                                <ChevronDown size={13} aria-hidden="true" />
                              </summary>
                              <pre>{part.data.input}</pre>
                            </details>
                          </div>
                        );
                      return null;
                    })}
                    {busy && !chart && (
                      <span className={styles.thinking}>
                        <i />
                        <i />
                        <i />
                        <span className="sr-only">{t('Working…')}</span>
                      </span>
                    )}
                  </div>
                </div>
              ),
            )}
            {error && (
              <p role="alert" className={styles.error}>
                {t('The demo stopped unexpectedly. Replay to try again.')}
              </p>
            )}
          </div>
          <div className={styles.composerArea}>
            <div
              className={styles.suggestions}
              role="group"
              aria-label={t('Try a sample question')}
            >
              {DEMO_SCENARIOS.map((item, index) => (
                <button
                  key={item.type}
                  type="button"
                  aria-pressed={scenario === index}
                  disabled={busy}
                  onClick={() => void run(index)}
                >
                  {t(item.label)}
                </button>
              ))}
            </div>
            <div className={styles.composer}>
              <span>
                {busy ? t('Generating your answer…') : t(DEMO_SCENARIOS[scenario].prompt)}
              </span>
              <button
                type="button"
                onClick={() => (busy ? void stop() : void run())}
                aria-label={busy ? t('Stop generating') : t('Send sample question')}
              >
                {busy ? (
                  <Square size={13} fill="currentColor" aria-hidden="true" />
                ) : (
                  <ArrowUp size={17} aria-hidden="true" />
                )}
              </button>
            </div>
            <div className={styles.composerFooter}>
              <span role="status">
                {busy
                  ? t('Streaming response')
                  : done
                    ? t('Analysis complete')
                    : count > 0
                      ? t('Generation stopped')
                      : t('Ready when you are')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
