import { Code2 } from 'lucide-react';
import Link from '../components/LocaleLink';
import { getTranslator, type Locale } from '../lib/i18n';
import { pageMetadata } from '../lib/page-metadata';
import { galleryEntries } from './catalog';
import styles from './gallery.module.css';

const guide = 'https://github.com/antvis/GPT-Vis/tree/ai/site/content/gallery';
export const metadataFor = (locale: Locale) =>
  pageMetadata({
    locale,
    title: 'Submit your work | GPT-Vis',
    description:
      'Share a chart, insight card, analysis report, or dashboard and its preview through a GitHub pull request.',
    path: '/gallery/contribute',
  });

export default function Content({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  return (
    <main className={`${styles.main} ${styles.contributionPage}`}>
      <nav className={styles.breadcrumb} aria-label={t('Breadcrumb')}>
        <Link href="/gallery">{t('Gallery')}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{t('Submit your work')}</span>
      </nav>
      <header className={`${styles.intro} site-paper-heading`}>
        <p className="site-eyebrow">{t('Built by the community')}</p>
        <h1 className="site-page-title">{t('Submit your work')}</h1>
        <p className={styles.description}>
          {t(
            'A chart, an insight card, a report, or a dashboard. Share the complete work and the source behind it.',
          )}
        </p>
      </header>
      <ol className={styles.contributionSteps} role="list">
        {[
          [
            'Create your work',
            'Create cases/your-work-name/index.tsx. Export metadata and your React component, using the official examples below as a reference.',
          ],
          [
            'Add a preview image',
            'Include authorship and data sources. Save a screenshot as preview.webp in the work directory and register the work and image in the Gallery catalog.',
          ],
          [
            'Preview and check',
            'From site/, run pnpm dev. Open your work page and check the mobile layout, keyboard controls, and preview image.',
          ],
          [
            'Open a pull request',
            'Submit the work directory and catalog entry together. Maintainers review the work before it appears on the published site.',
          ],
        ].map(([title, description]) => (
          <li key={title}>
            <h2>{t(title)}</h2>
            <p>{t(description)}</p>
          </li>
        ))}
      </ol>
      <section className={styles.config} aria-labelledby="complete-examples-heading">
        <h2 id="complete-examples-heading">{t('Explore complete examples')}</h2>
        <p>
          {t(
            'An original layout needs no extra metadata. Compare a narrative report and an interactive dashboard, both using synthetic data.',
          )}
        </p>
        <div className={styles.actionRow}>
          {galleryEntries
            .filter((entry) => entry.tags?.includes('demo'))
            .map((entry) => (
              <Link
                key={entry.slug}
                href={entry.href}
                className="site-button site-button-secondary"
              >
                {entry.title}
              </Link>
            ))}
        </div>
      </section>
      <div className={styles.actionRow}>
        <a href={guide} className="site-button site-button-primary">
          <Code2 size={16} aria-hidden="true" />
          {t('Read the contribution guide')}
        </a>
        <Link href="/gallery#artworks-heading" className="site-button site-button-secondary">
          {t('Explore community works')}
        </Link>
      </div>
    </main>
  );
}
