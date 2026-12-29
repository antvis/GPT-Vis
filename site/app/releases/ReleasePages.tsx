import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ChartPreview } from '../components/ChartPreview';
import { CodeBlock } from '../components/CodeBlock';
import { GithubIcon } from '../components/GithubIcon';
import Link from '../components/LocaleLink';
import { cn } from '../lib/cn';
import { getTranslator, localizeSample, type Locale } from '../lib/i18n';
import { pageMetadata } from '../lib/page-metadata';
import { formatDate, releasePath, releases } from './data';
import styles from './releases.module.css';

const repo = 'https://github.com/antvis/GPT-Vis';
const container = 'mx-auto w-full max-w-4xl px-5 pb-20 pt-12 sm:px-8 sm:pt-16';
const heading = 'text-balance text-4xl font-semibold leading-tight sm:text-5xl';
const lead = 'mt-4 max-w-2xl text-pretty text-base leading-relaxed text-on-surface sm:text-lg';
const textLink =
  'inline-flex items-center gap-2 font-medium text-primary underline-offset-4 hover:underline focus-visible:underline';

export const releaseParams = () => releases.map(({ version }) => ({ version }));

export function releaseMetadata(locale: Locale, version?: string) {
  if (!version)
    return pageMetadata({
      title: 'Release notes | GPT-Vis',
      description: 'GPT-Vis version history.',
      locale,
      path: '/releases',
    });
  const release = releases.find((entry) => entry.version === version);
  if (!release) notFound();
  const image = release.highlights.find((item) => item.image)?.image;
  return pageMetadata({
    title: `GPT-Vis ${version}: ${release.title[locale]}`,
    description: release.summary[locale],
    locale,
    path: releasePath(version),
    type: 'article',
    image: image && {
      src: `${releasePath(version)}/${image.file}`,
      alt: image.alt[locale],
      width: image.width,
      height: image.height,
    },
  });
}

export function ReleaseIndex({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  return (
    <main className={styles.paperPage} id="main-content">
      <div className={container}>
        <header className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
          <h1 className="site-page-title">{t('Release notes')}</h1>
          <a className={`${textLink} min-h-11 text-sm`} href={`${repo}/releases`}>
            <GithubIcon className="size-4" aria-hidden="true" />
            {t('GitHub Releases')}
          </a>
        </header>
        {releases.length > 0 && (
          <ol className={styles.timeline}>
            {releases.map((release, index) => {
              const latest = index === 0;
              const image = release.highlights.find((item) => item.image)?.image;
              const href = releasePath(release.version);
              return (
                <li
                  key={release.version}
                  className={styles.timelineItem}
                  data-latest={latest || undefined}
                >
                  <time className={styles.date} dateTime={release.publishedAt}>
                    {formatDate(release.publishedAt, locale)}
                  </time>
                  <div className={styles.entry}>
                    <div className={styles.entryMeta}>
                      <span className={styles.version}>{release.version}</span>
                      {latest && <span className={styles.latest}>{t('Latest release')}</span>}
                    </div>
                    <h2 className={styles.entryTitle}>
                      <Link href={href} className={textLink}>
                        <span>{release.title[locale]}</span>
                        <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                      </Link>
                    </h2>
                    <p className="mt-2 max-w-xl text-pretty leading-relaxed text-on-surface">
                      {release.summary[locale]}
                    </p>
                    {image && (
                      <div className={styles.chartPrint}>
                        <Image
                          src={`${href}/${image.file}`}
                          alt={image.alt[locale]}
                          width={image.width}
                          height={image.height}
                          className="h-auto w-full"
                        />
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </main>
  );
}

export function ReleasePage({ locale, version }: { locale: Locale; version: string }) {
  const release = releases.find((entry) => entry.version === version);
  if (!release) notFound();
  const t = getTranslator(locale);
  return (
    <main className={styles.paperPage} id="main-content">
      <article className={cn(container, 'min-w-0')}>
        <Link href="/releases" className={`${textLink} mb-6 min-h-11`}>
          <ArrowLeft className="size-4" aria-hidden="true" /> {t('Release notes')}
        </Link>
        <header>
          <time
            className="text-sm tabular-nums text-on-surface-variant"
            dateTime={release.publishedAt}
          >
            {formatDate(release.publishedAt, locale)}
          </time>
          <h1 className={`${heading} mt-2`}>GPT-Vis {version}</h1>
          <p className="mt-2 text-balance text-xl font-medium">{release.title[locale]}</p>
          <p className={lead}>{release.summary[locale]}</p>
          <a
            className={`${textLink} mt-4 min-h-11`}
            href={`${repo}/compare/${release.previousVersion}...${version}`}
          >
            {t('Compare changes on GitHub')} <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </header>
        {release.highlights.map(({ id, title, description, image, example, link }) => {
          const demo = example && (
            <div className="grid min-w-0 gap-4">
              <div
                data-release-chart={id}
                className="min-w-0 overflow-hidden rounded-lg border border-outline-variant bg-white"
                style={{ maxWidth: image?.width }}
              >
                <ChartPreview chartId={`${version}-${id}`} json={example} deferUntilVisible />
              </div>
              <CodeBlock
                code={JSON.stringify(localizeSample(example, locale), null, 2)}
                lang="json"
              />
            </div>
          );
          return (
            <section
              key={id}
              id={id}
              className="mt-10 scroll-mt-24 border-t border-outline-variant pt-8"
            >
              <h2 className="text-balance text-2xl font-semibold">{title[locale]}</h2>
              <p className="mb-5 mt-3 max-w-2xl text-pretty leading-relaxed text-on-surface">
                {description[locale]}
              </p>
              {image && (
                <Image
                  src={`${releasePath(version)}/${image.file}`}
                  alt={image.alt[locale]}
                  width={image.width}
                  height={image.height}
                  className="h-auto max-w-full rounded-lg border border-outline-variant"
                />
              )}
              {image && demo ? (
                <details className="group mt-3">
                  <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium text-primary underline-offset-4 hover:underline focus-visible:underline [&::-webkit-details-marker]:hidden">
                    <ChevronDown className="size-4 group-open:rotate-180" aria-hidden="true" />
                    {t('Run example and view code')}
                  </summary>
                  <div className="mt-2">{demo}</div>
                </details>
              ) : (
                demo
              )}
              {link && (
                <Link href={link.path} className={`${textLink} min-h-11`}>
                  {link.label[locale]} <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              )}
            </section>
          );
        })}
        {release.migration && (
          <section className="mt-10 border-t border-outline-variant pt-8" id="migration">
            <h2 className="text-balance text-2xl font-semibold">{t('TypeScript migration')}</h2>
            <p className="mb-5 mt-3 max-w-2xl text-pretty leading-relaxed text-on-surface">
              {release.migration.description[locale]}
            </p>
            {release.migration.code && <CodeBlock code={release.migration.code} lang="ts" />}
          </section>
        )}
      </article>
    </main>
  );
}
