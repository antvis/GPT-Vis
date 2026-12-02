'use client';

import { useTranslation } from './I18nProvider';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GPTVis, ThemeSpec } from '../../../src';
import { withChartTheme } from '../lib/chart-input';
import { cn } from '../lib/cn';
import { localizeSample } from '../lib/i18n';
import { useInView } from '../lib/use-in-view';
import { useLocale } from './I18nProvider';
import styles from './live-chart.module.css';
import Link from './LocaleLink';

let renderer: Promise<typeof import('../../../src')> | undefined;

export function LiveChart({
  input,
  theme,
  height = 280,
  wrapper = false,
  keepMounted = true,
  translateInput = true,
  label,
  autoHeight = false,
  revealOnReady = false,
  onPreviewSettled,
}: {
  input: string | Record<string, unknown>;
  theme?: ThemeSpec;
  height?: number;
  wrapper?: boolean;
  keepMounted?: boolean;
  /** Historical/community works keep their original language and data labels. */
  translateInput?: boolean;
  label: string;
  autoHeight?: boolean;
  revealOnReady?: boolean;
  onPreviewSettled?: () => void;
}) {
  const t = useTranslation();
  const locale = useLocale();
  const localizedInput = useMemo(
    () => (translateInput ? localizeSample(input, locale) : input),
    [input, locale, translateInput],
  );
  const { ref, inView } = useInView<HTMLDivElement>({
    once: keepMounted,
    threshold: 0.1,
    rootMargin: '0px',
  });
  const [width, setWidth] = useState(0);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  useEffect(() => {
    if (ready || error) onPreviewSettled?.();
  }, [ready, error, onPreviewSettled]);
  const instance = useRef<GPTVis | null>(null);
  const latest = useRef({ input: localizedInput, theme });
  const rendered = useRef<{ input: typeof localizedInput; theme?: ThemeSpec } | null>(null);

  useEffect(() => {
    latest.current = { input: localizedInput, theme };
  }, [localizedInput, theme]);

  // Wrapped charts preserve the author's original Syntax/JSON in their code tab.
  const wrapperTheme = wrapper ? theme : undefined;

  const draw = useCallback(
    (chart: GPTVis, input: typeof localizedInput, theme?: ThemeSpec) => {
      rendered.current = { input, theme };
      try {
        chart.render(wrapper ? input : withChartTheme(input, theme));
        setError('');
        setReady(true);
        if (revealOnReady) setHasDrawn(true);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : t('Could not load chart'));
      }
    },
    [revealOnReady, t, wrapper],
  );

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const resize = new ResizeObserver(([entry]) => {
      clearTimeout(timer);
      timer = setTimeout(() => setWidth(Math.floor(entry.contentRect.width)), 80);
    });
    // Fetch the renderer early; draw only when the chart is actually in view.
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        renderer ??= import('../../../src');
        void renderer.catch((cause: unknown) => {
          if (active) setError(cause instanceof Error ? cause.message : t('Could not load chart'));
        });
        preload.disconnect();
      },
      { rootMargin: '200px' },
    );
    resize.observe(element);
    preload.observe(element);
    return () => {
      active = false;
      clearTimeout(timer);
      resize.disconnect();
      preload.disconnect();
    };
  }, [ref, t]);

  useEffect(() => {
    const element = ref.current;
    if (!element || !inView || !width) return;
    let active = true;
    let chart: GPTVis | undefined;
    const frame = requestAnimationFrame(() => {
      renderer ??= import('../../../src');
      void renderer
        .then(({ GPTVis }) => {
          if (!active) return;
          chart = new GPTVis({
            container: element,
            width,
            height,
            theme: wrapperTheme,
            wrapper,
            locale: locale === 'zh' ? 'zh-CN' : 'en-US',
          });
          instance.current = chart;
          const current = latest.current;
          draw(chart, current.input, current.theme);
        })
        .catch((cause: unknown) => {
          if (active) setError(cause instanceof Error ? cause.message : t('Could not load chart'));
        });
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      setReady(false);
      instance.current = null;
      rendered.current = null;
      chart?.destroy();
      element.replaceChildren();
    };
  }, [draw, height, inView, locale, ref, wrapperTheme, width, wrapper, t]);

  useEffect(() => {
    const chart = instance.current;
    if (!chart || (rendered.current?.input === localizedInput && rendered.current.theme === theme))
      return;
    const frame = requestAnimationFrame(() => draw(chart, localizedInput, theme));
    return () => cancelAnimationFrame(frame);
  }, [draw, localizedInput, theme, width, height, inView, locale, wrapperTheme]);

  return (
    <div
      className={cn(styles.liveChart, wrapper && 'gpt-vis-site-wrapper')}
      style={autoHeight ? { minHeight: height } : { height }}
      data-live-chart-state={error ? 'error' : ready ? 'ready' : 'loading'}
      data-chart-reveal={revealOnReady ? (hasDrawn ? 'shown' : 'pending') : undefined}
      role="group"
      aria-label={label}
    >
      <div ref={ref} className="h-full w-full" />
      {error && (
        <p role="alert" className={styles.chartError}>
          {t('Could not preview this chart.')} <Link href="/examples">{t('Open examples')}</Link>
        </p>
      )}
    </div>
  );
}
