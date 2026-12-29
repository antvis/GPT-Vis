import { Braces, ScanLine, Shapes } from 'lucide-react';
import { cn } from '../../lib/cn';
import { getTranslator, type Locale } from '../../lib/i18n';

export function ExamplesHero({
  locale,
  kind,
  count,
  panelCount,
}: {
  locale: Locale;
  kind: 'charts' | 'annotations';
  count: number;
  panelCount?: number;
}) {
  const t = getTranslator(locale);
  const analysis = kind === 'annotations';
  const Icon = analysis ? ScanLine : Shapes;
  return (
    <header className="examples-hero">
      <div className="examples-hero-copy">
        <p className="site-eyebrow">{t(analysis ? 'THE ANALYSIS LIBRARY' : 'THE CHART LIBRARY')}</p>
        <h1 className="text-balance">
          {t(analysis ? 'An annotation for every finding.' : 'A chart for every kind of data.')}
        </h1>
        <p className="text-pretty">
          {t(
            analysis
              ? 'Find your starting point. Explore analysis previews, open a guide, and copy the configuration for your data.'
              : 'Find your starting point. Explore live charts, copy the JSON or Syntax, and make it your own.',
          )}
        </p>
        <div className="examples-hero-notes">
          <span>
            <Icon className="size-3.5" aria-hidden="true" />
            {panelCount
              ? t('{charts} basic visualizations · {layouts} multi-panel layouts', {
                  charts: count,
                  layouts: panelCount,
                })
              : `${count} ${t(analysis ? 'analysis capabilities' : 'chart types')}`}
          </span>
          <span>
            <Braces className="size-3.5" aria-hidden="true" />
            {analysis ? t('JSON configurations') : t('JSON & Syntax')}
          </span>
        </div>
      </div>
      <div
        className={cn('examples-hero-art', analysis && 'examples-analysis-art')}
        aria-hidden="true"
      >
        <span className="examples-art-note">
          {t(analysis ? 'the finding, on the chart ↘' : 'find your way to show it ↘')}
        </span>
        <div className="examples-art-sheet">
          <span className="examples-art-tape" />
          {analysis ? (
            <svg viewBox="0 0 200 138" fill="none">
              <rect x="29" y="34" width="72" height="75" fill="var(--site-sand)" />
              <path d="M18 109H184M18 19V109" stroke="var(--site-accent-line)" />
              <path
                d="M18 82H184M18 55H184M18 28H184"
                stroke="var(--site-line-cool)"
                strokeDasharray="2 4"
              />
              <path d="M18 67H184" stroke="var(--site-heading-mark)" strokeDasharray="4 3" />
              <path
                d="m22 95 27-25 27 15 28-47 27 22 29-40 21 31"
                stroke="var(--primary)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="m22 95 27-25 27 15 28-47 27 22 29-40 21 31V109H22Z"
                fill="var(--primary)"
                fillOpacity=".05"
              />
              <circle cx="160" cy="20" r="9" stroke="var(--site-accent-line)" />
              <circle cx="160" cy="20" r="3.5" fill="var(--primary)" stroke="var(--background)" />
              <path d="M160 11V4H116" stroke="var(--site-heading-blue)" />
              <text x="114" y="7" textAnchor="end" fill="var(--primary)" fontSize="8">
                maxY
              </text>
              <rect
                x="145"
                y="61"
                width="39"
                height="13"
                rx="2"
                fill="var(--site-paper)"
                stroke="var(--site-line)"
              />
              <text x="164" y="70" textAnchor="middle" fill="var(--site-muted)" fontSize="8">
                mean
              </text>
              <text x="65" y="124" textAnchor="middle" fill="var(--site-muted)" fontSize="8">
                rangeX
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 180 110" fill="none">
              <path d="M16 90H166M16 20V90" stroke="var(--site-accent-line)" />
              <path
                d="M16 68H166M16 46H166M16 24H166"
                stroke="var(--site-line-cool)"
                strokeDasharray="2 4"
              />
              <rect x="32" y="53" width="22" height="37" fill="var(--site-accent)" />
              <rect x="70" y="34" width="22" height="56" fill="var(--site-sand)" />
              <rect x="108" y="17" width="22" height="73" fill="var(--site-accent)" />
              <path
                d="m26 45 36-19 35 17 43-32"
                stroke="var(--primary)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {[
                ['26', '45'],
                ['62', '26'],
                ['97', '43'],
                ['140', '11'],
              ].map(([cx, cy]) => (
                <circle
                  key={cx}
                  cx={cx}
                  cy={cy}
                  r="2.5"
                  fill="var(--background)"
                  stroke="var(--primary)"
                />
              ))}
            </svg>
          )}
          <span>
            {t(analysis ? 'your finding, a little clearer.' : 'your data, a little clearer.')}
          </span>
        </div>
        {analysis && (
          <div className="examples-art-ranking">
            <span>topN</span>
            <i />
            <i />
            <i />
            <small>01&nbsp;&nbsp;02&nbsp;&nbsp;03</small>
          </div>
        )}
        <span className="examples-art-badge">
          {count}
          <small>{t(analysis ? 'ways to explain' : 'ways to see it')}</small>
        </span>
      </div>
    </header>
  );
}
