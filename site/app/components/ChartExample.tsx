'use client';

import { useLocale, useTranslation } from './I18nProvider';

import { useMemo, useState } from 'react';
import { ExampleScene, type Scene } from '../examples/components/ExampleScene';
import { exampleCode, presetThemeId } from '../examples/example-code';
import { sdkAvailabilityLabel, type SdkAvailability } from '../examples/sdk-availability';
import { localizeSample } from '../lib/i18n';
import { useExampleTheme } from '../themes/active-theme';
import { DEFAULT_THEME } from '../themes/presets';
import { ChartPreview } from './ChartPreview';
import { CopyButton } from './CopyButton';
import { Select } from './Select';

type CodeSyntax = 'json' | 'dsl';

interface ChartExampleProps {
  title: string;
  dsl?: string;
  json?: Record<string, unknown>;
  chartId: string;
  scene?: Scene;
  context?: { summary: string; source: { name: string; href: string } };
  sdkAvailability?: SdkAvailability;
}

export function ChartExample({
  title,
  dsl,
  json,
  chartId,
  scene,
  context,
  sdkAvailability,
}: ChartExampleProps) {
  const t = useTranslation();
  const locale = useLocale();
  const theme = useExampleTheme() ?? DEFAULT_THEME;
  const supportsJson = Boolean(json && json.type !== 'summary');
  const [syntax, setSyntax] = useState<CodeSyntax>(supportsJson ? 'json' : 'dsl');
  const [showCode, setShowCode] = useState(false);
  const hasCode = Boolean(dsl);
  const isPanelLayout = json?.type === 'concat' || json?.type === 'facet';
  const input = syntax === 'json' && supportsJson ? json : (dsl ?? json);
  const code = useMemo(
    () => (input ? exampleCode(localizeSample(input, locale), theme, locale) : ''),
    [input, locale, theme],
  );
  const syntaxLabel = !supportsJson || !presetThemeId(theme) ? 'Syntax + JavaScript' : 'Syntax';
  const chart = (
    <ChartPreview
      wrapper
      deferUntilVisible
      dsl={dsl}
      json={json}
      codeFormat={syntax}
      chartId={chartId}
      className="h-full min-h-0"
    />
  );

  return (
    <div className="example-live-card" id={scene?.id}>
      <div className="example-live-toolbar">
        <p>
          <span className="example-live-dot" aria-hidden="true" />
          <span className="example-live-title">
            {title}
            {context && (
              <>
                <span className="example-live-context"> {t(context.summary)}</span>{' '}
                <a href={context.source.href} title={t(context.source.name)}>
                  {t('View source data')}
                </a>
              </>
            )}
          </span>
        </p>
        {hasCode && (
          <Select
            aria-label={t('Code format')}
            value={syntax}
            onChange={(value) => setSyntax(value as CodeSyntax)}
            options={[
              ...(supportsJson ? [{ value: 'json', label: 'JSON' }] : []),
              { value: 'dsl', label: syntaxLabel },
            ]}
          />
        )}
      </div>
      <div className="example-view-toolbar">
        <div role="group" aria-label={t('Example view')} className="flex items-center gap-1">
          <button type="button" aria-pressed={!showCode} onClick={() => setShowCode(false)}>
            {t('Chart')}
          </button>
          <button type="button" aria-pressed={showCode} onClick={() => setShowCode(true)}>
            {t('Code')}
          </button>
        </div>
        {showCode && <CopyButton text={code} theme="light" />}
      </div>
      {showCode && sdkAvailability && (
        <p className="example-sdk-note">{sdkAvailabilityLabel(sdkAvailability, t)}</p>
      )}
      <div
        data-scene={scene?.type}
        className={
          isPanelLayout ? 'example-live-preview example-live-panels' : 'example-live-preview'
        }
      >
        {showCode && (
          <pre tabIndex={0} aria-label={t('Example code')} className="example-live-code">
            <code>{code}</code>
          </pre>
        )}
        <div
          className="h-full"
          aria-hidden={showCode}
          inert={showCode}
          style={{ visibility: showCode ? 'hidden' : undefined }}
        >
          {scene ? (
            <ExampleScene scene={scene} codeFormat={syntax} chartId={chartId}>
              {chart}
            </ExampleScene>
          ) : (
            chart
          )}
        </div>
      </div>
    </div>
  );
}
