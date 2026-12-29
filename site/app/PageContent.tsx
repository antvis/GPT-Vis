import { ArrowRight, ArrowUpRight, Braces, Sparkles } from 'lucide-react';
import { GenerationDemo } from './components/GenerationDemo';
import { AnalysisShowcase } from './components/home/AnalysisShowcase';
import { AnnotationShowcase } from './components/home/AnnotationShowcase';
import { CommunitySection } from './components/home/CommunitySection';
import { HeadingArtwork } from './components/home/HeadingArtwork';
import { HeroArtwork } from './components/home/HeroArtwork';
import { HeroGuides } from './components/home/HeroGuides';
import { HeroSlogan } from './components/home/HeroSlogan';
import { IntegrationOptions } from './components/home/IntegrationOptions';
import { Reveal } from './components/home/Reveal';
import { ThemeGallery } from './components/home/ThemeGallery';
import Link from './components/LocaleLink';
import { annotationsData } from './examples/examplesData/annotations';
import { methods } from './examples/methods/catalog';
import styles from './home.module.css';
import { getTranslator, type Locale } from './lib/i18n';
import { pageMetadata } from './lib/page-metadata';
import { releasePath, releases } from './releases/data';

const analysisCount = annotationsData.examples.length;

export const pageMetadataFor = (locale: Locale) =>
  pageMetadata({
    locale,
    title: 'GPT-Vis — Turn AI answers into charts.',
    description: getTranslator(locale)(
      'An open-source visualization library for AI agents and applications. Render charts from JSON or Syntax, explain findings with {annotations} analysis capabilities, and customize themes.',
      { annotations: analysisCount },
    ),
    path: '/',
  });

export default function Home({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  const [latestRelease] = releases;
  return (
    <main className={styles.page} id="main-content">
      <section className={styles.hero} aria-labelledby="hero-heading">
        <HeroGuides className={styles.heroGuides} />
        <div className={styles.heroCopy}>
          <div className={styles.slogan}>
            <p className={styles.eyebrow}>{t('OPEN-SOURCE VISUALIZATION FOR AI')}</p>
            <HeroSlogan locale={locale} />
            {latestRelease && (
              <Link
                href={releasePath(latestRelease.version)}
                className={styles.releaseTag}
                aria-label={t('Release notes for {version}', { version: latestRelease.version })}
              >
                <span className={styles.releaseTagFace}>
                  <span className={styles.releaseTagNew}>NEW</span>
                  {latestRelease.version}
                </span>
              </Link>
            )}
          </div>
          <p className={styles.heroDescription}>
            {t(
              'Ask your assistant for a chart, or bring live visualizations into your app. Render multiple visualization types as your model responds, from statistical charts to relationship graphs, tables, and summaries. Style them all with one theme.',
            )}{' '}
          </p>
          <div className={styles.actions}>
            <a href="#integrate" className={styles.primaryButton}>
              {t('Use with your agent')} <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <Link href="/docs/quickstart" className={styles.secondaryButton}>
              {t('Build with the SDK')} <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <p className={styles.heroFootnote}>
            {t('Use in desktop assistants, coding agents, and editors that support Skills.')}{' '}
          </p>
        </div>
        <HeroArtwork />
      </section>
      <div className={styles.proofStrip}>
        <span>{t('Multiple chart types')}</span>
        <span>
          <Braces className="size-4" aria-hidden="true" />
          Syntax & JSON
        </span>
        <span>
          <Sparkles className="size-4" aria-hidden="true" />
          {t('Agent Skill included')}{' '}
        </span>
        <span>
          {t('Built on')} <strong>G2 · G6 · T8</strong>
        </span>
      </div>
      <section className={styles.section} id="integrate" aria-labelledby="integrate-heading">
        <Reveal className={styles.sectionHeading} data-wash="sage">
          <div>
            <div className={styles.headingKicker}>
              <p className={styles.eyebrow}>{t('01 / GET STARTED')}</p>
              <HeadingArtwork kind="integrate" />
            </div>
            <h2 id="integrate-heading">
              {t('Your agent.')} <br />
              {t('Now with charts.')}{' '}
            </h2>
          </div>
          <p>
            {t(
              'Ask your agent to pick a chart, generate its configuration, or build a reusable theme. Or bring the rendering SDK into your application.',
            )}{' '}
          </p>
        </Reveal>
        <IntegrationOptions />
      </section>
      <section className={styles.section} id="streaming" aria-labelledby="streaming-heading">
        <Reveal className={styles.sectionHeading} data-wash="blue">
          <div>
            <div className={styles.headingKicker}>
              <p className={styles.eyebrow}>{t('02 / BUILT FOR MODEL OUTPUT')}</p>
              <HeadingArtwork kind="streaming" />
            </div>
            <h2 id="streaming-heading">
              {t('The answer streams in.')} <br />
              {t('The chart takes shape.')}{' '}
            </h2>
          </div>
          <p>
            {t(
              'A question, a tool call, a visual answer. Follow an agent conversation as GPT-Vis turns streaming data into an interactive chart.',
            )}{' '}
          </p>
        </Reveal>
        <GenerationDemo />
        <p className="mt-5 text-sm text-on-surface-variant">
          <Link href="/docs/streaming" className="site-text-link">
            {t('Read the streaming guide →')}{' '}
          </Link>
        </p>
      </section>
      <section className={styles.section} id="ava" aria-labelledby="ava-heading">
        <Reveal className={styles.sectionHeading} data-wash="amber">
          <div>
            <div className={styles.headingKicker}>
              <p className={styles.eyebrow}>{t('AVA / ANALYSIS')}</p>
              <HeadingArtwork kind="analysis" />
            </div>
            <h2 id="ava-heading">
              {t('Ask a question.')} <br />
              {t('See the evidence.')}
            </h2>
          </div>
          <p>
            {t(
              'AVA answers a question from the data. GPT-Vis draws the chart and marks the finding.',
            )}
          </p>
        </Reveal>
        <AnalysisShowcase />
        <div className={styles.analysisFooter}>
          <span>{t('Explore trends, anomalies and the drivers of change.')}</span>
          <Link href="/examples/methods" className={styles.secondaryButton}>
            {t('See all {count} analysis methods', { count: methods.length })}
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>
      <section className={styles.upcoming} id="analysis" aria-labelledby="analysis-heading">
        <div className={styles.section}>
          <Reveal className={styles.sectionHeading} data-wash="rose">
            <div>
              <div className={styles.headingKicker}>
                <p className={styles.eyebrow}>{t('03 / ANALYSIS, MADE VISIBLE')}</p>
                <HeadingArtwork kind="annotations" />
              </div>
              <h2 id="analysis-heading">
                {t('From data points.')} <br />
                {t('To a clearer story.')}
              </h2>
            </div>
            <p>
              {t(
                '{count} analysis capabilities, built into your charts. Find turning points, compare against a target, or show what contributes most. Each finding stays connected to the data and configuration behind it.',
                { count: analysisCount },
              )}
            </p>
          </Reveal>
          <AnnotationShowcase />
          <div className={styles.analysisFooter}>
            <span>
              {t('Multiple visualizations. {annotations} ways to bring the findings into focus.', {
                annotations: analysisCount,
              })}
            </span>
            <Link href="/examples/annotations" className={styles.secondaryButton}>
              {t('Explore analysis capabilities')}{' '}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
      <section className={styles.appearance} id="themes" aria-labelledby="themes-heading">
        <div className={styles.section}>
          <span id="charts" />
          <Reveal className={styles.sectionHeading} data-wash="violet">
            <div>
              <div className={styles.headingKicker}>
                <p className={styles.eyebrow}>{t('APPEARANCE / MAKE IT YOURS')}</p>
                <HeadingArtwork kind="themes" />
              </div>
              <h2 id="themes-heading">
                {t('Charts that match')} <br />
                {t('your style.')}{' '}
              </h2>
            </div>
            <p>
              {t(
                'GPT-Vis supports theme configuration for colors, fonts, and chart styles. Try a gallery preset below, or create a theme from your brand, slides, or UI in Studio.',
              )}{' '}
            </p>
          </Reveal>
          <ThemeGallery />
        </div>
      </section>
      <CommunitySection />
      <footer className={styles.footer}>
        <div className={styles.footerBrand}>
          <Link href="/">
            <strong>GPT-Vis</strong>
          </Link>
          <p>{t('Visualization for AI agents and applications.')}</p>
        </div>
        <nav aria-label={t('Footer navigation')}>
          <Link href="/docs/agent-skill">Agent Skill</Link>
          <Link href="/docs">{t('Documentation')}</Link>
          <Link href="/examples">{t('Examples')}</Link>
          <Link href="/themes">{t('Theme Studio')}</Link>
          <Link href="/releases">{t('Release notes')}</Link>
          <a href="https://github.com/antvis/GPT-Vis" target="_blank" rel="noopener noreferrer">
            {t('GitHub ↗')}{' '}
          </a>
          <a
            href="https://github.com/antvis/GPT-Vis/issues"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('Issues ↗')}{' '}
          </a>
        </nav>
        <p className={styles.copyright}>{t('An open-source project by AntV. MIT License.')}</p>
      </footer>
    </main>
  );
}
