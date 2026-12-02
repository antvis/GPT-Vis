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
      'Share a chart, insight card, analysis report, or dashboard through a GitHub pull request. Start with one TSX file.',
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
            'Start with one file',
            'Create cases/your-work-name/index.tsx. Export metadata and your React component, using the official examples below as a reference.',
          ],
          [
            'Make it your own',
            'Add your data, findings, layout, and interactions. The site generates a preview from your complete work. Include authorship and data sources.',
          ],
          [
            'Preview and check',
            'From site/, run pnpm check:gallery and pnpm dev. Open your work page and check the mobile layout, keyboard controls, and original aspect ratio.',
          ],
          [
            'Open a pull request',
            'Submit your work directory. The site discovers it automatically; maintainers review the work before it appears on the published site.',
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
