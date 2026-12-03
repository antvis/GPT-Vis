'use client';

import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ThemeSpec } from '../../../src';
import { useTranslation } from '../components/I18nProvider';
import { LiveChart } from '../components/LiveChart';
import { cn } from '../lib/cn';
import type { ThemeExample } from './examples';
import styles from './themes.module.css';

export function ThemeChart({
  example,
  theme,
  index,
  onExpand,
  expanded = false,
}: {
  example: ThemeExample;
  theme: ThemeSpec;
  index: number;
  onExpand?: () => void;
  expanded?: boolean;
}) {
  const t = useTranslation();
  const ref = useRef<HTMLElement>(null);
  const [nearby, setNearby] = useState(expanded);
  useEffect(() => {
    const element = ref.current;
    if (!element || expanded) return;
    const observer = new IntersectionObserver(([entry]) => setNearby(entry.isIntersecting), {
      rootMargin: '500px',
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [expanded]);

  const height = expanded ? Math.max(example.height, 520) : example.height;
  return (
    <article
      ref={ref}
      data-chart-type={example.type}
      className={cn(
        'mb-5 break-inside-avoid overflow-hidden rounded-xl border border-outline-variant bg-white shadow-xs',
        !expanded && styles.card,
      )}
    >
      <div
        className={cn(styles.chart, example.type === 'table' && styles.tableSurface)}
        style={{ backgroundColor: theme.style?.backgroundColor ?? theme.tokens?.colorBackground }}
      >
        {nearby ? (
          <LiveChart
            input={example.input}
            theme={theme}
            height={height}
            autoHeight={example.type === 'table'}
            label={t(example.name)}
          />
        ) : (
          <div style={{ height }} className="flex items-center justify-center">
            <span className="sr-only">
              {t(example.name)} {t('preview loads as you scroll')}
            </span>
          </div>
        )}
      </div>
      <footer className="flex items-center justify-between gap-3 border-t border-outline-variant/60 bg-surface-container px-4 py-2.5">
        <span className="flex items-center gap-3 text-sm font-medium">
          <span className="font-mono text-xs tabular-nums text-slate-400">
            {String(index + 1).padStart(2, '0')}
          </span>
          {t(example.name)}
        </span>
        {onExpand && (
          <button
            type="button"
            onClick={onExpand}
            aria-label={t('Expand {name}', { name: t(example.name) })}
            className="flex size-11 items-center justify-center rounded-lg text-slate-500 hover:bg-primary-container hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
          >
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </button>
        )}
      </footer>
    </article>
  );
}
