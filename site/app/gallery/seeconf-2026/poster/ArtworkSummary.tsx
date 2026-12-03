'use client';

import { useEffect, useRef, useState } from 'react';
import type { Summary } from '../../../../../src';
import type { ArtworkTheme } from './artwork-templates';
import { canRenderSeeconfInsight, normalizeSeeconfInsight, seeconfInsightText } from './insight';

export function ArtworkSummary({ syntax, theme }: { syntax: string; theme: ArtworkTheme }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'plain'>('loading');

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (!canRenderSeeconfInsight(syntax)) return;
    let disposed = false;
    let summary: ReturnType<typeof Summary> | undefined;
    import('../../../../../src')
      .then(({ Summary }) => {
        if (disposed) return;
        const styles = getComputedStyle(container);
        const summaryStyle = theme.charts?.summary?.style;
        summary = Summary({
          container,
          theme: {
            ...theme,
            charts: {
              ...theme.charts,
              summary: {
                style: {
                  ...summaryStyle,
                  backgroundColor: 'transparent',
                  summary: {
                    ...summaryStyle?.summary,
                    fontFamily: styles.fontFamily,
                    fontSize: parseFloat(styles.fontSize),
                    lineHeight: parseFloat(styles.lineHeight),
                  },
                },
              },
            },
          },
        });
        summary.render(normalizeSeeconfInsight(syntax));
        if (!container.textContent?.trim()) throw new Error('洞察未完成绘制');
        setState('ready');
      })
      .catch(() => {
        if (disposed) return;
        container.replaceChildren();
        setState('plain');
      });
    return () => {
      disposed = true;
      summary?.destroy();
    };
  }, [syntax, theme]);

  return (
    <div
      data-artwork-insight
      data-artwork-summary-state={
        !canRenderSeeconfInsight(syntax) || state === 'plain' ? 'ready' : state
      }
      aria-busy={canRenderSeeconfInsight(syntax) && state === 'loading'}
      className="min-w-0 text-pretty tabular-nums"
    >
      <div ref={containerRef} hidden={state === 'plain'} />
      {state !== 'ready' && <p>{seeconfInsightText(syntax)}</p>}
    </div>
  );
}
