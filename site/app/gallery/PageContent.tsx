import { Sparkles } from 'lucide-react';
import { HeadingAccent } from '../components/HeadingAccent';
import { cn } from '../lib/cn';
import { getTranslator, type Locale } from '../lib/i18n';
import { pageMetadata } from '../lib/page-metadata';
import { galleryCollections, galleryEntries } from './catalog';
import { ExhibitionWall } from './ExhibitionWall';
import styles from './gallery.module.css';
import { CollectionDock, GalleryActions } from './GalleryChrome';
import { WorkGrid } from './WorkGrid';

export const pageMetadataFor = (locale: Locale) =>
  pageMetadata({
    locale,
    title: 'Community Gallery | GPT-Vis',
    description:
      'Explore charts, insight cards, analysis reports, and dashboards made with GPT-Vis. Discover community work and contribute your own.',
    path: '/gallery',
  });

export default function Content({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  const featuredIds = [
    ...new Set(
      galleryCollections
        .flatMap((collection) => collection.featured ?? [])
        .concat(galleryEntries.map((entry) => entry.slug)),
    ),
  ].slice(0, 8);
  const featured = featuredIds.map((slug) => galleryEntries.find((entry) => entry.slug === slug)!);
  return (
    <main className={cn(styles.main, styles.showroom)} data-gallery-home data-locale={locale}>
      <section className={styles.exhibitionHero} aria-labelledby="gallery-title">
        <header className={styles.exhibitionIntro}>
          <div className={styles.heroEdition}>
            <span>
              <Sparkles size={13} aria-hidden="true" /> {t('Made with GPT-Vis')}
            </span>
            <span className={styles.editionCount}>
              {galleryEntries.length} {t('works')}
            </span>
          </div>
          <div className={styles.heroHeadline}>
            <h1 id="gallery-title">
              <span>{t('Data,')}</span>
              {locale === 'en' ? ' ' : null}
              <HeadingAccent text={t('made into [stories].')} />
            </h1>
          </div>
          <p className={styles.description}>
            {t(
              'One chart is just the beginning. Explore what the community creates with data, and add your own perspective.',
            )}
          </p>
          <GalleryActions locale={locale} />
          <p className={styles.heroFootnote}>
            <span aria-hidden="true" />
            {t('Open source. Open to your ideas.')}
          </p>
          <CollectionDock locale={locale} />
        </header>
        <ExhibitionWall entries={featured} />
      </section>
      <div className={styles.galleryBody}>
        <WorkGrid entries={galleryEntries} />
      </div>
    </main>
  );
}
