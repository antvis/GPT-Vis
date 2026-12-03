import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { HeadingAccent } from '../components/HeadingAccent';
import Link from '../components/LocaleLink';
import { cn } from '../lib/cn';
import { getTranslator, type Locale } from '../lib/i18n';
import { pageMetadata } from '../lib/page-metadata';
import { collectionHref, galleryCollections, galleryEntries } from './catalog';
import { ExhibitionWall } from './ExhibitionWall';
import styles from './gallery.module.css';
import { WorkGrid } from './WorkGrid';

export const collectionStaticParams = () => galleryCollections.map(({ slug }) => ({ slug }));
export function metadataFor(slug: string, locale: Locale) {
  const collection = galleryCollections.find((item) => item.slug === slug);
  if (!collection) notFound();
  return pageMetadata({
    locale,
    title: `${getTranslator(locale)(collection.title)} | GPT-Vis`,
    description: collection.description,
    path: collectionHref(collection),
  });
}
export default function Content({ slug, locale }: { slug: string; locale: Locale }) {
  const collection = galleryCollections.find((item) => item.slug === slug);
  if (!collection) notFound();
  const t = getTranslator(locale);
  const byId = new Map(galleryEntries.map((entry) => [entry.slug, entry]));
  const entries = collection.cases.map((id) => byId.get(id)!);
  const featured = (collection.featured ?? collection.cases.slice(0, 8)).map((id) => byId.get(id)!);
  const seeconf = slug === 'seeconf-2026';
  return (
    <main
      className={cn(styles.main, styles.showroom)}
      data-gallery-collection={slug}
      data-locale={locale}
    >
      <section
        className={cn(styles.exhibitionHero, styles.collectionHero)}
        aria-labelledby="collection-title"
      >
        <header className={cn(styles.exhibitionIntro, styles.collectionIntro)}>
          <Link href="/gallery" className={styles.eventBack}>
            <ArrowLeft size={14} aria-hidden="true" />
            {t('Gallery')}
          </Link>
          <div className={styles.eventMasthead}>
            {seeconf && (
              <Image
                src="/gallery/seeconf-2026/materials/seeconf-logo.png"
                alt="SEE Conf"
                width={44}
                height={44}
              />
            )}
            <span>{seeconf ? t('AntV booth · Created together') : t('Community collection')}</span>
          </div>
          <h1 id="collection-title" className={styles.eventTitle}>
            {seeconf ? (
              <>
                <span>SEE Conf</span>
                <span className={styles.eventYear}>
                  <HeadingAccent text="[2026]" />
                  <span className={styles.eventEdition}>{t('Community creations')}</span>
                </span>
              </>
            ) : (
              collection.title
            )}
          </h1>
          <p className={styles.eventLead}>{t('One question. A new way to see the data.')}</p>
          <p className={styles.description}>{t(collection.description)}</p>
          <div className={cn(styles.actionRow, styles.heroActions)} data-gallery-actions>
            <a href="#artworks-heading" className={cn(styles.heroButton, styles.heroPrimary)}>
              {t('View all {count} works', { count: collection.cases.length })}
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            {seeconf && (
              <a
                href="https://seeconf.antfin.com/"
                target="_blank"
                rel="noreferrer"
                className={cn(styles.heroButton, styles.heroSecondary)}
              >
                {t('SEE Conf website')}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </div>
        </header>
        <ExhibitionWall entries={featured} />
        <footer className={styles.eventFooter}>
          <p>{seeconf ? t('Ant Experience Technology Conference') : collection.title}</p>
          <div className={styles.eventWorkflow} aria-label={t('Creation workflow')}>
            <span>
              <b>01</b>
              {t('Ask a question')}
            </span>
            <span>
              <b>02</b>
              {t('Analyze with AVA')}
            </span>
            <span>
              <b>03</b>
              {t('Visualize with GPT-Vis')}
            </span>
          </div>
        </footer>
      </section>
      <div className={styles.galleryBody}>
        <WorkGrid entries={entries} />
      </div>
    </main>
  );
}
