'use client';

import { useContext, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from '../../../components/I18nProvider';
import { artworkSignals } from './artwork-templates';
import { ArtworkActivity } from './ArtworkActivity';
import { ArtworkComposition } from './ArtworkComposition';
import { seeconfInsightText } from './insight';
import type { ArtworkPreview } from './preview';

export function ArtworkCard({
  preview,
  cardRef,
}: {
  preview: ArtworkPreview;
  cardRef?: React.Ref<HTMLDivElement>;
}) {
  const t = useTranslation();
  const active = useContext(ArtworkActivity);
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const { template, theme, title, insight, config, signature } = preview;
  const signals = artworkSignals(config);
  const minimumPlotHeight =
    config.type === 'radar'
      ? 480
      : config.type === 'venn'
        ? 320
        : config.type === 'sankey'
          ? Math.max(
              300,
              Math.max(
                new Set(config.data.map((row) => row.source)).size,
                new Set(config.data.map((row) => row.target)).size,
              ) *
                20 +
                48,
            )
          : undefined;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !active) return;
    let disposed = false;
    let chart: import('../../../../../src').GPTVis | undefined;
    let mount: HTMLDivElement | undefined;
    let observer: ResizeObserver | undefined;
    let lastWidth = 0;
    let lastHeight = 0;
    import('../../../../../src')
      .then(({ GPTVis }) => {
        if (disposed) return;
        const render = () => {
          if (!container.clientWidth || !container.clientHeight) return;
          if (lastWidth === container.clientWidth && lastHeight === container.clientHeight) return;
          lastWidth = container.clientWidth;
          lastHeight = container.clientHeight;
          chart?.destroy();
          mount?.remove();
          // Renderers own this node and may change its sizing during cleanup.
          mount = document.createElement('div');
          mount.style.width = `${lastWidth}px`;
          mount.style.height = `${lastHeight}px`;
          container.appendChild(mount);
          try {
            chart = new GPTVis({
              container: mount,
              width: lastWidth,
              height: lastHeight,
              theme,
              wrapper: false,
              locale: 'zh-CN',
            });
            // Keep the card material visible beneath the themed plot.
            chart.render({
              ...config,
              ...(config.type === 'venn'
                ? { data: config.data.map((row) => ({ ...row, label: '' })) }
                : {}),
              ...((config.type === 'column' || config.type === 'bar') &&
              config.data.some((row) => !Number.isInteger(row.value))
                ? { label: false }
                : {}),
              style: {
                ...('style' in config ? config.style : {}),
                backgroundColor: 'transparent',
                ...(config.type === 'venn' ? { palette: theme.tokens?.category10 } : {}),
                ...(config.type === 'scatter' && theme.id === 'neon-circuit'
                  ? { mark: { point: { size: 5, lineWidth: 0.5 } } }
                  : {}),
                ...(config.type === 'treemap' && theme.id === 'mono-signal'
                  ? {
                      label: {
                        fill: theme.tokens?.colorTextInverse,
                      },
                    }
                  : {}),
              },
            });
            setLoading(false);
          } catch {
            setError(true);
            setLoading(false);
          }
        };
        render();
        observer = new ResizeObserver(render);
        observer.observe(container);
      })
      .catch(() => {
        if (!disposed) {
          setError(true);
          setLoading(false);
        }
      });
    return () => {
      disposed = true;
      observer?.disconnect();
      chart?.destroy();
      mount?.remove();
    };
  }, [config, theme, active]);

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border shadow-sm"
      style={{ borderColor: theme.tokens?.colorStroke }}
    >
      <div
        ref={cardRef}
        data-artwork-template={template.id}
        data-artwork-theme={theme.id}
        data-artwork-signals={signals.length}
        className="artwork-poster relative isolate flex flex-col"
        style={
          {
            backgroundColor: theme.tokens?.colorBackground,
            color: theme.tokens?.colorText,
            fontFamily: theme.tokens?.fontFamily,
            '--artwork-accent': theme.tokens?.colorDefault,
            '--artwork-secondary': theme.tokens?.category10?.[1],
            '--artwork-background': theme.tokens?.colorBackground,
            '--artwork-surface': theme.tokens?.colorSurface,
            '--artwork-ink': theme.tokens?.colorText,
            '--artwork-muted': theme.tokens?.colorTextSecondary,
            '--artwork-stroke': theme.tokens?.colorStroke,
          } as CSSProperties
        }
      >
        <div
          aria-hidden="true"
          className="artwork-surface pointer-events-none absolute inset-0 -z-10"
        />
        <div className="artwork-masthead">
          <div className="artwork-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/gallery/seeconf-2026/materials/antv.svg" alt="" width={27} height={24} />
            <span>AntV</span>
          </div>
          <span className="artwork-eyebrow">{template.eyebrow}</span>
          <span className="artwork-edition">SEE Conf / 2026</span>
        </div>
        <ArtworkComposition preview={preview} signals={signals}>
          <div
            className="artwork-plot relative min-h-0 min-w-0"
            style={{ minHeight: minimumPlotHeight }}
            role="img"
            aria-label={`${title}，${preview.chartLabel}。${seeconfInsightText(insight)}`}
            aria-busy={active && loading}
            data-artwork-chart-state={
              !active ? 'idle' : error ? 'error' : loading ? 'loading' : 'ready'
            }
          >
            <div ref={containerRef} className="absolute inset-0" aria-hidden="true" />
            {(!active || loading) && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span role="status">{t('Rendering artwork…')}</span>
              </div>
            )}
            {error && (
              <p
                role="alert"
                className="absolute inset-0 flex items-center justify-center text-pretty text-xs"
              >
                {t(
                  'Could not render this artwork. The saved data and insight are available below.',
                )}
              </p>
            )}
          </div>
        </ArtworkComposition>
        <div className="artwork-footer">
          <p className="text-pretty">
            {preview.dataset.sourceUrl ? (
              <a href={preview.dataset.sourceUrl} target="_blank" rel="noreferrer">
                {preview.dataset.sourceLabel}
              </a>
            ) : (
              preview.dataset.sourceLabel
            )}
            {preview.dataset.licenseUrl && (
              <>
                {' '}
                ·{' '}
                <a href={preview.dataset.licenseUrl} target="_blank" rel="noreferrer">
                  许可
                </a>
              </>
            )}
          </p>
          <div className="artwork-creator">
            <span>创作者：</span>
            <strong className="artwork-creator-name">{signature}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
