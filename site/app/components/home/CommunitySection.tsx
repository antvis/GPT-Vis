'use client';

import { useTranslation } from '../I18nProvider';

import { ArrowUpRight, GitFork, MessageSquare, Star } from 'lucide-react';
import { useInView } from '../../lib/use-in-view';
import { GithubIcon } from '../GithubIcon';
import styles from './community.module.css';

const repository = 'https://github.com/antvis/GPT-Vis';

function RollingDigit({ digit, place }: { digit: number; place: number }) {
  // Render the final digit immediately; only the entrance animates from zero.
  const pace = Math.min(place, 2);
  const offset = (3 - pace) * 10 + digit;

  return (
    <span className={styles.starDigit}>
      <span
        className={styles.starDigitTrack}
        style={{
          transform: `translateY(-${offset * 1.2}em)`,
          animationDuration: `${1600 - pace * 300}ms`,
        }}
      >
        {Array.from({ length: offset + 1 }, (_, index) => (
          <span key={index}>{index % 10}</span>
        ))}
      </span>
    </span>
  );
}

export function CommunitySection({
  stats,
}: {
  stats: { stars: number; forks: number; date: string } | null;
}) {
  const t = useTranslation();
  const { ref, inView } = useInView<HTMLElement>();
  const starDigits = stats?.stars.toLocaleString('en-US');

  return (
    <section
      ref={ref}
      className={styles.section}
      aria-labelledby="community-heading"
      data-visible={inView}
    >
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className="site-eyebrow">{t('BUILT IN THE OPEN · AN ANTV PROJECT')}</p>
          <h2 id="community-heading">
            {t('Your next idea')} <br />
            {t('belongs here, too.')}{' '}
          </h2>
          <p>
            {t(
              'GPT-Vis grows with the people using it. Share a report, suggest a chart, or help build the next feature.',
            )}{' '}
          </p>
          <div className={styles.links}>
            <a
              href={repository}
              className="site-button site-button-primary"
              target="_blank"
              rel="noopener noreferrer"
            >
              <GithubIcon className="size-4" aria-hidden="true" /> {t('Explore on GitHub')}{' '}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            <a
              href={`${repository}/issues/new/choose`}
              className={styles.issueLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageSquare className="size-3.5" aria-hidden="true" /> {t('Share an idea')}{' '}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>
          <p className={styles.source}>
            {t('MIT licensed ·')}{' '}
            <a href={`${repository}/releases`} target="_blank" rel="noopener noreferrer">
              {t('Release notes ↗')}{' '}
            </a>
          </p>
        </div>
        <div className={styles.board}>
          <svg
            className={styles.constellation}
            viewBox="0 0 480 310"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M45 160L112 35L300 58L435 140L365 265L120 275Z"
              stroke="#d6cde2"
              strokeDasharray="4 6"
            />
            {[
              [45, 160],
              [112, 35],
              [300, 58],
              [435, 140],
              [365, 265],
              [120, 275],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="4" fill="#c7badb" />
            ))}
          </svg>
          <a
            href={repository}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.starPaper}
          >
            <span className={styles.tape} />
            <div>
              <GithubIcon className="size-4" aria-hidden="true" /> antvis / GPT-Vis
            </div>
            <span className={styles.starLabel}>
              <Star className="size-4" aria-hidden="true" /> {t('GITHUB STARS')}{' '}
            </span>
            {starDigits && (
              <strong
                data-github-stars
                aria-label={t('{value} GitHub stars', { value: starDigits })}
              >
                <span className={styles.starNumber} aria-hidden="true">
                  {Array.from(starDigits).map((digit, index) =>
                    digit === ',' ? (
                      <span key={starDigits.length - index}>,</span>
                    ) : (
                      <RollingDigit
                        key={starDigits.length - index}
                        digit={Number(digit)}
                        place={starDigits.slice(index + 1).replaceAll(',', '').length}
                      />
                    ),
                  )}
                </span>
              </strong>
            )}
            <p>{t('A little star goes a long way.')}</p>
            <footer>
              {stats ? t('GitHub snapshot · {date}', { date: stats.date }) : t('Explore on GitHub')}{' '}
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </footer>
          </a>
          {stats && (
            <a
              className={styles.forkSlip}
              href={`${repository}/forks`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitFork className="size-5" aria-hidden="true" />
              <strong data-github-forks>{stats.forks.toLocaleString('en-US')}</strong>
              <span>{t('forks & counting')}</span>
            </a>
          )}
          <div className={styles.ideaSlip} aria-hidden="true">
            <span>{t('THE NEXT CONTRIBUTION')}</span>
            <strong>{t('Could be yours.')}</strong>
            <p>{t('an example · a theme · a fix')}</p>
            <span className={styles.ideaLine} />
            <span className={styles.ideaLine} />
          </div>
          <span className={styles.sticker} aria-hidden="true">
            {t('made')} <br />
            {t('together.')}{' '}
          </span>
        </div>
      </div>
    </section>
  );
}
