import type { ReactNode } from 'react';
import type { ArtworkSignal, ArtworkTemplateId } from './artwork-templates';
import { ArtworkSummary } from './ArtworkSummary';
import { ArtworkVennDetails } from './ArtworkVennDetails';
import type { ArtworkPreview } from './preview';

function Evidence({ signals }: { signals: ArtworkSignal[] }) {
  if (!signals.length) return null;
  return (
    <div className="artwork-evidence">
      {signals.map((signal) => (
        <div key={signal.kind} className="artwork-signal">
          <p className="artwork-signal-kind">{signal.kind}</p>
          <p className="artwork-signal-value tabular-nums">
            <span
              style={{
                fontSize: `min(1em, calc((100cqi - ${signal.unit ? signal.unit.length * 13 + 8 : 0}px) / ${signal.value.length * 0.68}))`,
              }}
            >
              {signal.value}
            </span>
            <span className="artwork-signal-unit">{signal.unit}</span>
          </p>
          <p className="artwork-signal-caption text-pretty">{signal.label}</p>
        </div>
      ))}
    </div>
  );
}

function Reading({ preview }: { preview: ArtworkPreview }) {
  return (
    <div className="artwork-reading">
      <p className="artwork-reading-label">{preview.template.note}</p>
      <ArtworkSummary syntax={preview.insight} theme={preview.theme} />
    </div>
  );
}

function Headline({ preview }: { preview: ArtworkPreview }) {
  return <h2 className="artwork-title text-balance">{preview.title}</h2>;
}

function Figure({ preview, children }: { preview: ArtworkPreview; children: ReactNode }) {
  return (
    <figure className="artwork-figure">
      <figcaption className="artwork-figure-caption">
        <span className="artwork-figure-index">图 / FIG.</span>
        <span className="artwork-figure-source">{preview.dataset.title}</span>
        <span className="artwork-figure-rule" aria-hidden="true" />
      </figcaption>
      {children}
      {preview.config.type === 'venn' && (
        <ArtworkVennDetails config={preview.config} theme={preview.theme} />
      )}
      {preview.config.type === 'treemap' && (
        <ul className="artwork-tree-legend" aria-label="色块所属分组">
          {preview.config.data
            .toSorted((a, b) => b.value - a.value)
            .map((group, index) => (
              <li key={group.name}>
                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor:
                      preview.theme.tokens?.category10?.[
                        index % preview.theme.tokens.category10.length
                      ],
                  }}
                />
                {group.name}
              </li>
            ))}
        </ul>
      )}
    </figure>
  );
}

// Each case is an authored HTML composition. Only the content primitives and
// the actual GPT-Vis plot are shared; the templates do not run design prompts.
export function ArtworkComposition({
  preview,
  signals,
  children,
}: {
  preview: ArtworkPreview;
  signals: ArtworkSignal[];
  children: ReactNode;
}) {
  const { template } = preview;
  const title = <Headline preview={preview} />;
  const note = <Reading preview={preview} />;
  const evidence = <Evidence signals={signals} />;
  const figure = <Figure preview={preview}>{children}</Figure>;
  const emblem = <ArtworkEmblem templateId={template.id} />;
  let composition: ReactNode;

  switch (template.id) {
    case 'gpt-vis':
      composition = (
        <>
          <header className="canvas-heading">
            <span className="canvas-glyph">{emblem}</span>
            <div className="canvas-heading-copy">
              <p className="artwork-kicker">好奇心的另一种形状 / NOTES ON DATA</p>
              {title}
            </div>
          </header>
          <aside className="canvas-evidence">{evidence}</aside>
          {figure}
          <div className="canvas-reading">{note}</div>
        </>
      );
      break;
    case 'midnight':
      composition = (
        <>
          <header className="cinema-opening">
            <div className="cinema-label">
              {emblem}
              <span>
                数据放映室<span>DATA IN THE DARK</span>
              </span>
            </div>
            {title}
          </header>
          <div className="cinema-screen">
            {figure}
            <span className="cinema-corner" aria-hidden="true" />
          </div>
          <div className="cinema-credits">
            {note}
            {evidence}
          </div>
        </>
      );
      break;
    case 'paper':
      composition = (
        <>
          <header className="journal-heading">
            <div className="journal-dateline">
              <span>一份关于数据的来信</span>
              <span>SEE CONF · 数据特刊</span>
            </div>
            {title}
          </header>
          <aside className="journal-margin">
            <div className="journal-mark">
              {emblem}
              <span>读数与手记</span>
            </div>
            {evidence}
          </aside>
          {figure}
          <div className="journal-editorial">{note}</div>
        </>
      );
      break;
    case 'product':
      composition = (
        <>
          <header className="observatory-heading">
            <p className="artwork-kicker">
              <span className="observatory-dot" aria-hidden="true" />
              数据观察 / OBSERVATIONS
            </p>
            {title}
          </header>
          {figure}
          <div className="observatory-evidence">{evidence}</div>
          <aside className="observatory-explanation">
            <div className="observatory-symbol">
              {emblem}
              <span>从图中看见</span>
            </div>
            {note}
          </aside>
        </>
      );
      break;
    case 'neon-circuit':
      composition = (
        <>
          <header className="terminal-heading">
            <p className="artwork-kicker">
              {emblem}
              <span>SIGNAL STUDY / 数据讯号</span>
            </p>
            {title}
          </header>
          <div className="terminal-console">
            {evidence}
            {note}
          </div>
          <div className="terminal-field">
            <div className="terminal-rail" aria-hidden="true">
              <span>GPT-VIS</span>
              <i />
              <span>SEE CONF</span>
            </div>
            {figure}
          </div>
        </>
      );
      break;
    case 'terra-print':
      composition = (
        <>
          <div className="earth-plate">
            {figure}
            <div className="earth-colophon">
              {evidence}
              <div className="earth-seal">{emblem}</div>
            </div>
          </div>
          <aside className="earth-folio">
            <div className="earth-tab" aria-hidden="true" />
            <p className="artwork-kicker">数据田野 / FIELD NOTES</p>
            {title}
            {note}
          </aside>
        </>
      );
      break;
    case 'mono-signal':
      composition = (
        <>
          <header className="archive-heading">
            <div>
              <p className="artwork-kicker">研究题名 / SUBJECT</p>
              {title}
            </div>
          </header>
          <div className="archive-drawing">{figure}</div>
          <aside className="archive-ledger">
            <div className="archive-register">
              {emblem}
              <span>
                图表手记<span>FIGURE NOTES</span>
              </span>
            </div>
            {evidence}
            {note}
          </aside>
          <p className="archive-caption">
            DATA STUDIES<span>{preview.dataset.title}</span>
          </p>
        </>
      );
      break;
    case 'candy-pop':
      composition = (
        <>
          <header className="scrapbook-heading">
            <div>
              <p className="artwork-kicker">把发现收集起来 / LITTLE DISCOVERIES</p>
              {title}
            </div>
            <span className="scrapbook-stamp">
              {emblem}
              <span>
                DATA
                <br />
                LOVE
              </span>
            </span>
          </header>
          <div className="scrapbook-stage">
            <div className="scrapbook-mount">
              <span className="scrapbook-tape" aria-hidden="true" />
              {figure}
            </div>
            <div className="scrapbook-note">
              {note}
              <svg
                className="scrapbook-spark"
                aria-hidden="true"
                viewBox="0 0 40 40"
                focusable="false"
              >
                <path d="m20 2 4 11 10-6-6 10 10 3-10 4 6 10-10-6-4 10-4-10-10 6 6-10-10-4 10-3-6-10 10 6Z" />
              </svg>
            </div>
            <div className="scrapbook-callouts">
              <Evidence signals={signals.slice(0, 1)} />
            </div>
          </div>
        </>
      );
      break;
    case 'pop':
      composition = (
        <>
          <div className="manifesto-opening">
            {note}
            {evidence}
            <span className="manifesto-star">{emblem}</span>
          </div>
          {figure}
          <header className="manifesto-headline">
            <span className="artwork-kicker">让数据发声 / LET THE DATA SPEAK</span>
            {title}
          </header>
        </>
      );
      break;
    case 'bauhaus':
      composition = (
        <>
          <header className="form-heading">
            <span className="form-symbol">{emblem}</span>
            <div>
              <p className="artwork-kicker">形态与秩序 / FORM & ORDER</p>
              {title}
            </div>
          </header>
          <div className="form-plot">{figure}</div>
          <aside className="form-column">
            <div className="form-geometry" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            {evidence}
          </aside>
          <div className="form-note">{note}</div>
        </>
      );
      break;
  }

  return <div className={`artwork-composition artwork-layout-${template.id}`}>{composition}</div>;
}

const emblems: Record<ArtworkTemplateId, string> = {
  'gpt-vis':
    'M40 10V70 M10 40H70 M19 19L61 61 M19 61L61 19 M28 12L52 68 M12 28L68 52 M12 52L68 28 M28 68L52 12',
  midnight: 'M52 10A30 30 0 1 0 70 53A26 26 0 0 1 52 10Z',
  paper:
    'M12 18H37V64H12Z M43 18H68V64H43Z M20 28H29 M20 37H29 M20 46H29 M51 28H60 M51 37H60 M51 46H60 M6 70H74',
  product:
    'M40 8V18 M40 62V72 M8 40H18 M62 40H72 M20 20L26 26 M54 54L60 60 M20 60L26 54 M54 26L60 20 M40 25A15 15 0 1 0 40 55A15 15 0 1 0 40 25Z M40 34A6 6 0 1 0 40 46A6 6 0 1 0 40 34Z',
  'neon-circuit': 'M4 40H20L29 14L43 66L54 30L62 40H76 M12 16V8H24 M56 72H68V64',
  'terra-print': 'M40 7L70 24V56L40 73L10 56V24Z M40 20L58 30V50L40 60L22 50V30Z',
  'mono-signal': 'M10 10H70V70H10Z M10 28H70 M28 10V70 M39 40H59 M39 51H59',
  'candy-pop':
    'M40 6L48 13L59 11L63 22L74 27L70 39L74 51L62 57L58 69L47 67L39 75L31 67L19 69L16 57L5 51L9 39L5 27L17 22L21 11L32 13Z',
  pop: 'M40 4L48 23L67 13L60 34L78 42L58 49L67 69L47 59L39 78L32 57L12 68L21 47L2 39L23 32L13 12L33 22Z',
  bauhaus: 'M8 8H38V38H8Z M48 8H72V32H48Z M8 72L29 44L50 72Z M72 48A24 24 0 0 0 48 72H72Z',
};

function ArtworkEmblem({ templateId }: { templateId: ArtworkTemplateId }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 80" className="artwork-emblem-svg" fill="none">
      <path
        d={emblems[templateId]}
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
