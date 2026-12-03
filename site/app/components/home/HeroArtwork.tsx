'use client';

import { useTranslation } from '../I18nProvider';

import { GitBranch, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { useInView } from '../../lib/use-in-view';
import { THEME_EXAMPLES } from '../../themes/examples';
import styles from './hero-artwork.module.css';

const productPoints = [
  { month: 'Jan', x: 36, y: 180 },
  { month: 'Feb', x: 128, y: 145 },
  { month: 'Mar', x: 222, y: 124 },
  { month: 'Apr', x: 318, y: 81 },
  { month: 'May', x: 414, y: 58 },
  { month: 'Jun', x: 516, y: 22 },
].map((point) => ({ ...point, value: Math.round(15 + ((200 - point.y) * 25) / 55) }));
const aprilGain = productPoints[3].value - productPoints[2].value;

export function HeroArtwork() {
  const t = useTranslation();
  const [scene, setScene] = useState(0);
  const { ref: artwork, inView } = useInView<HTMLElement>({ threshold: 0.25 });
  const frame = useRef(0);
  const pointer = useRef<{
    bounds: DOMRect;
    scrollY: number;
    layers: { element: HTMLElement; depth: number }[];
  } | null>(null);
  const clip = useId();

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function enter(event: PointerEvent<HTMLDivElement>) {
    if (
      event.pointerType !== 'mouse' ||
      !matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches
    )
      return;
    // Measure the stationary scene once, before writing any card transforms.
    pointer.current = {
      bounds: event.currentTarget.getBoundingClientRect(),
      scrollY: window.scrollY,
      layers: Array.from(
        event.currentTarget.querySelectorAll<HTMLElement>(`.${styles.paper}`),
        (element) => ({
          element,
          depth: Number(getComputedStyle(element).getPropertyValue('--depth')),
        }),
      ),
    };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const motion = pointer.current;
    if (!motion) return;
    const { bounds, layers, scrollY } = motion;
    const x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
    const y = Math.max(
      -1,
      Math.min(
        1,
        ((event.clientY - bounds.top + window.scrollY - scrollY) / bounds.height - 0.5) * 2,
      ),
    );
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      for (const { element, depth } of layers) {
        element.style.translate = `${x * 4 * depth}px ${y * 3 * depth}px`;
      }
    });
  }

  function reset() {
    cancelAnimationFrame(frame.current);
    for (const { element } of pointer.current?.layers ?? []) element.style.translate = '0px 0px';
    pointer.current = null;
  }

  return (
    <figure ref={artwork} className={styles.artwork} data-visible={inView}>
      <div
        className={styles.artScene}
        onPointerEnter={enter}
        onPointerMove={move}
        onPointerLeave={reset}
        onPointerCancel={reset}
        aria-hidden="true"
      >
        <div key={scene} className={styles.artLayers}>
          <svg className={styles.connectors} viewBox="0 0 1100 440" fill="none">
            <path
              d="M100 140C170 30 285 30 330 75M760 60C910 0 1010 35 1020 160M890 350C790 440 630 425 600 370"
              stroke="var(--site-accent-line)"
              strokeDasharray="4 6"
            />
            <path
              d="M322 65L331 76L315 78M1008 151L1020 164L1029 149"
              stroke="var(--site-accent-line)"
            />
          </svg>
          <div className={styles.sourceSheet}>
            <div className={`${styles.paper} ${styles.photoPaper}`}>
              <svg className={styles.paperAsset} viewBox="137 106 750 475">
                <defs>
                  <clipPath id={`${clip}-source`}>
                    <path
                      clipRule="evenodd"
                      d="M139 108H885V580H139ZM157 195a8 8 0 1 0 16 0 8 8 0 1 0-16 0ZM157 489a8 8 0 1 0 16 0 8 8 0 1 0-16 0Z"
                    />
                  </clipPath>
                </defs>
                <image
                  href="/home/source-sheet.png"
                  width="1024"
                  height="690"
                  clipPath={`url(#${clip}-source)`}
                />
                <g className={styles.sourceInk}>
                  <text x="202" y="168" className={styles.sourceTitle}>
                    monthly.csv
                  </text>
                  <text x="220" y="237">
                    {t('Month')}
                  </text>
                  <text x="536" y="237">
                    {t('Product')}
                  </text>
                  {productPoints.slice(2).map(({ month, value }, index) => (
                    <g
                      key={month}
                      className={month === 'Apr' ? styles.sourceFocus : undefined}
                      transform={`translate(0 ${[305, 371, 432, 497][index]})`}
                    >
                      <text x="220">{t(month)}</text>
                      <text x="536">{value}</text>
                    </g>
                  ))}
                </g>
              </svg>
            </div>
          </div>
          <div className={styles.mainPlot}>
            <div className={styles.paper}>
              <span className={styles.tape} />
              <div className={styles.plotHeader}>
                <span className={styles.plotDot} /> {t('A good direction')}{' '}
                <span>{t('JAN — JUN')}</span>
              </div>
              <div className={styles.plotMetric}>
                {t('More room to grow.')} <Sparkles size={20} />
              </div>
              <svg viewBox="0 0 540 245" className={styles.plotSvg}>
                <defs>
                  <clipPath id={clip}>
                    <rect width="540" height="245" className={styles.plotMask} />
                  </clipPath>
                </defs>
                {[35, 90, 145, 200].map((y, i) => (
                  <g key={y}>
                    <path d={`M35 ${y}H520`} stroke="#ece9f1" strokeDasharray="3 5" />
                    <text x="4" y={y + 4} fill="#817b8b" fontSize="10">
                      {90 - i * 25}
                    </text>
                  </g>
                ))}
                <g clipPath={`url(#${clip})`}>
                  <path
                    d="M36 180C75 180 92 139 128 145S186 182 222 124S275 137 318 81S378 100 414 58S476 70 516 22V200H36Z"
                    fill="#7047eb"
                    fillOpacity=".09"
                  />
                  <path
                    d="M36 180C75 180 92 139 128 145S186 182 222 124S275 137 318 81S378 100 414 58S476 70 516 22"
                    fill="none"
                    stroke="#7047eb"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M36 193C84 191 89 169 128 174S185 156 222 163S283 122 318 137S376 113 414 122S473 84 516 96"
                    fill="none"
                    stroke="#3b9bb7"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {productPoints.map(({ x, y }) => (
                    <circle
                      key={x}
                      cx={x}
                      cy={y}
                      r="4"
                      fill="white"
                      stroke="#7047eb"
                      strokeWidth="2"
                    />
                  ))}
                </g>
                {productPoints.map(({ month, x }) => (
                  <text key={month} x={x} y="228" textAnchor="middle" fill="#817b8b" fontSize="10">
                    {t(month)}
                  </text>
                ))}
              </svg>
              <div className={styles.plotLegend}>
                <span>
                  <i style={{ background: '#7047eb' }} /> {t('Product')}{' '}
                </span>
                <span>
                  <i style={{ background: '#3b9bb7' }} /> {t('Services')}{' '}
                </span>
                <span>{t('Small inputs. Clearer stories.')}</span>
              </div>
            </div>
          </div>
          <div className={styles.networkSlip}>
            <div className={styles.paper}>
              <div className={styles.slipTitle}>
                <GitBranch size={13} /> {t('ideas, connected')}{' '}
              </div>
              <svg viewBox="0 0 230 150">
                <g fill="none" stroke="#c8c0d8" strokeWidth="1.5">
                  <path d="M111 68L40 29L35 115L111 68L192 25L199 117L111 68M40 29L192 25M35 115L199 117" />
                </g>
                {[
                  [40, 29, '#b7e1d0'],
                  [35, 115, '#e9b0c1'],
                  [192, 25, '#f1d18b'],
                  [199, 117, '#bcadf1'],
                ].map(([x, y, color]) => (
                  <circle
                    key={String(x)}
                    cx={x}
                    cy={y}
                    r="13"
                    fill={String(color)}
                    stroke="white"
                    strokeWidth="3"
                  />
                ))}
                <circle cx="111" cy="68" r="22" fill="#7047eb" />
                <text
                  x="111"
                  y="72"
                  textAnchor="middle"
                  fill="white"
                  fontSize="11"
                  fontWeight="600"
                >
                  {t('Ideas')}{' '}
                </text>
              </svg>
            </div>
          </div>
          <div className={styles.donutSlip}>
            <div className={styles.paper}>
              <span className={styles.slipTitle}>{t('A little perspective')}</span>
              <svg className={styles.donutChart} viewBox="0 0 210 210">
                <g fill="none" strokeWidth="28" transform="rotate(-90 105 105)">
                  <circle cx="105" cy="105" r="68" stroke="#f0edf5" />
                  <circle cx="105" cy="105" r="68" stroke="#7047eb" strokeDasharray="157 428" />
                  <circle
                    cx="105"
                    cy="105"
                    r="68"
                    stroke="#3b9bb7"
                    strokeDasharray="128 428"
                    strokeDashoffset="-163"
                  />
                  <circle
                    cx="105"
                    cy="105"
                    r="68"
                    stroke="#f0af54"
                    strokeDasharray="79 428"
                    strokeDashoffset="-297"
                  />
                  <circle
                    cx="105"
                    cy="105"
                    r="68"
                    stroke="#e87787"
                    strokeDasharray="39 428"
                    strokeDashoffset="-382"
                  />
                </g>
                <text
                  x="105"
                  y="105"
                  textAnchor="middle"
                  fill="#302b3d"
                  fontSize="32"
                  fontWeight="700"
                >
                  {THEME_EXAMPLES.length}
                </text>
                <text x="105" y="127" textAnchor="middle" fill="#82798d" fontSize="11">
                  {t('ways to see it')}{' '}
                </text>
              </svg>
              <div className={styles.donutCaption}>
                <span /> {t('Make every part count.')}{' '}
              </div>
              <svg className={styles.indexTab} viewBox="126 135 389 44">
                <defs>
                  <clipPath id={`${clip}-tab`}>
                    <path d="M136 137H513V177H136Q128 177 128 169V145Q128 137 136 137Z" />
                  </clipPath>
                </defs>
                <image
                  href="/home/index-tab.png"
                  width="640"
                  height="320"
                  clipPath={`url(#${clip}-tab)`}
                />
              </svg>
            </div>
          </div>
          <div className={styles.proofNote}>
            <div className={`${styles.paper} ${styles.photoPaper}`}>
              <svg className={styles.paperAsset} viewBox="92 72 595 437">
                <defs>
                  <clipPath id={`${clip}-proof`}>
                    <path d="M116 156L94 135L162 74L180 100H683V506H116Z" />
                  </clipPath>
                </defs>
                <image
                  href="/home/proof-note.png"
                  width="800"
                  height="609"
                  clipPath={`url(#${clip}-proof)`}
                />
                <text className={styles.proofLabel} x="168" y="222">
                  {t('Largest monthly gain')}
                </text>
                <text className={styles.proofFinding} x="168" y="330">
                  {t('Apr')} <tspan>+{aprilGain}</tspan>
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="sr-only">
        {t(
          'A collage of source data, a rising product trend with its largest gain marked in April, a network, and a ring chart.',
        )}{' '}
      </figcaption>
      <button
        type="button"
        className={styles.replayScene}
        onClick={() => setScene((value) => value + 1)}
      >
        <RotateCcw aria-hidden="true" className="size-3.5" /> {t('Replay the scene')}{' '}
      </button>
    </figure>
  );
}
