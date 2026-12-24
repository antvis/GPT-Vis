'use client';

import { chartLocale } from '../../lib/i18n';
import { useLocale, useTranslation } from '../I18nProvider';

import { GPTVis } from '@antv/gpt-vis';
import { useCallback, useEffect, useRef, useState } from 'react';

const STREAM_INTERVAL = 10;

interface StreamingRenderProps {
  code: string;
  streaming: boolean;
  onComplete?: () => void;
  maxHeight?: number;
}

export default function StreamingRender(props: StreamingRenderProps) {
  return <StreamingSession key={props.code} {...props} />;
}

function StreamingSession({ code, streaming, onComplete, maxHeight }: StreamingRenderProps) {
  const t = useTranslation();
  const locale = useLocale();
  const [streamedCode, setStreamedCode] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const codePanelRef = useRef<HTMLDivElement>(null);
  const gptVisRef = useRef<GPTVis | null>(null);
  const lastRendered = useRef('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef(0);
  const userScrolledUpRef = useRef(false);

  const stopStreaming = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Suppress unhandled rejections from G2/G6 during streaming
  useEffect(() => {
    if (!streaming) return;
    const handler = (e: PromiseRejectionEvent) => {
      e.preventDefault();
    };
    window.addEventListener('unhandledrejection', handler);
    return () => window.removeEventListener('unhandledrejection', handler);
  }, [streaming]);

  // Reset userScrolledUp when streaming starts
  useEffect(() => {
    if (streaming) userScrolledUpRef.current = false;
  }, [streaming]);

  // Auto-scroll code panel to bottom during streaming unless user scrolled up
  useEffect(() => {
    if (!streaming) return;
    const scrollTimer = setInterval(() => {
      const el = codePanelRef.current;
      if (!el || userScrolledUpRef.current) return;
      el.scrollTop = el.scrollHeight;
    }, 100);
    return () => clearInterval(scrollTimer);
  }, [streaming]);

  // Restore the last complete slice even when the stream is paused or finished.
  useEffect(() => {
    if (!containerRef.current) return;
    const chart = new GPTVis({ container: containerRef.current, locale: chartLocale(locale) });
    gptVisRef.current = chart;
    if (lastRendered.current) chart.render(lastRendered.current);
    return () => {
      chart.destroy();
      gptVisRef.current = null;
    };
  }, [locale]);

  // Start/stop streaming based on prop
  useEffect(() => {
    if (!streaming) {
      stopStreaming();
      return;
    }

    stopStreaming();
    let i = progressRef.current;

    timerRef.current = setInterval(() => {
      i++;
      progressRef.current = i;
      const partial = code.slice(0, i);
      setStreamedCode(partial);

      const isEnd = i >= code.length;
      const lastNewline = partial.lastIndexOf('\n');
      const renderSlice = isEnd ? partial : lastNewline > 0 ? partial.slice(0, lastNewline) : '';

      if (renderSlice && renderSlice !== lastRendered.current && gptVisRef.current) {
        try {
          gptVisRef.current.render(renderSlice);
          lastRendered.current = renderSlice;
        } catch {
          // partial syntax not yet parseable, ignore
        }
      }

      if (isEnd) {
        clearInterval(timerRef.current!);
        timerRef.current = null;
        onComplete?.();
      }
    }, STREAM_INTERVAL);

    return stopStreaming;
  }, [streaming, code, stopStreaming, onComplete]);

  return (
    <div className="w-full rounded-xl border border-gray-200 overflow-hidden bg-white">
      <div className="flex flex-col md:flex-row" style={{ minHeight: 360 }}>
        {/* Code Panel */}
        <div
          ref={codePanelRef}
          className="w-full md:w-1/2 border-b md:border-b-0 md:border-r border-gray-200 overflow-auto bg-white p-5 h-44 md:h-auto"
          onScroll={() => {
            const el = codePanelRef.current;
            if (!el) return;
            userScrolledUpRef.current = el.scrollHeight - el.scrollTop - el.clientHeight > 30;
          }}
          style={{ maxHeight: maxHeight }}
        >
          <pre className="m-0 text-sm leading-relaxed text-gray-800 whitespace-pre-wrap break-words font-mono">
            <code>
              {streamedCode || (
                <span className="text-gray-400 italic">{t('Waiting to render...')}</span>
              )}
            </code>
          </pre>
        </div>

        {/* Chart Panel */}
        <div className="w-full md:w-1/2 p-5 flex items-center justify-center h-56 md:h-auto">
          <div ref={containerRef} className="w-full h-full" />
        </div>
      </div>
    </div>
  );
}
