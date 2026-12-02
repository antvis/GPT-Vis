import { ArrowRight, ArrowUpRight, GitPullRequest, Layers } from 'lucide-react';
import Image from 'next/image';
import Link from '../components/LocaleLink';
import { cn } from '../lib/cn';
import { getTranslator, type Locale } from '../lib/i18n';
import { collectionHref, galleryCollections } from './catalog';
import styles from './gallery.module.css';

export function GalleryActions({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  return (
    <div className={cn(styles.actionRow, styles.heroActions)} data-gallery-actions>
      <a href="#artworks-heading" className={cn(styles.heroButton, styles.heroPrimary)}>
        <span>{t('View all works')}</span>
        <ArrowRight size={17} aria-hidden="true" />
      </a>
      <Link href="/gallery/contribute" className={cn(styles.heroButton, styles.heroSecondary)}>
        <GitPullRequest size={16} aria-hidden="true" />
        <span>{t('Submit your work')}</span>
        <ArrowUpRight size={15} aria-hidden="true" />
      </Link>
    </div>
  );
}

/** One bounded dock for every collection, including future community events. */
export function CollectionDock({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  if (!galleryCollections.length) return null;
  return (
    <aside
      className={styles.collectionDock}
      aria-labelledby="collections-heading"
      data-collection-dock
    >
      <h2 id="collections-heading" className="sr-only">
        {t('Collections')}
      </h2>
      <ul className={styles.collectionDockList}>
        {galleryCollections.map((collection) => (
          <li key={collection.slug}>
            <Link href={collectionHref(collection)} className={styles.collectionDockLink}>
              <span className={styles.collectionDockCard}>
                <span className={styles.dockHeader}>
                  <span>{t('Collections')}</span>
                  <span>{t('From the booth')}</span>
                </span>
                {collection.slug === 'seeconf-2026' ? (
                  <span className={styles.dockLogo}>
                    <Image
                      src="/gallery/seeconf-2026/materials/seeconf-logo.png"
                      alt=""
                      width={48}
                      height={48}
                    />
                  </span>
                ) : (
                  <span className={styles.dockLogo} aria-hidden="true">
                    <Layers size={24} />
                  </span>
                )}
                <span className={styles.dockCopy}>
                  <strong>{collection.title}</strong>
                  <span>
                    {collection.slug === 'seeconf-2026' ? `${t('AntV booth')} · ` : ''}
                    {collection.cases.length} {t('works')}
                  </span>
                </span>
                <span className={styles.dockFooter}>
                  <span>{t('Explore the collection')}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </span>
                <svg
                  className={styles.dockPaperclip}
                  viewBox="0 0 18 34"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M6 25V8a5 5 0 0 1 10 0v18a6.5 6.5 0 0 1-13 0V10a3 3 0 0 1 6 0v15"
                    stroke="#647480"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />
                  <path
                    d="M6 25V8a5 5 0 0 1 10 0v18a6.5 6.5 0 0 1-13 0V10a3 3 0 0 1 6 0v15"
                    stroke="#e9f0f4"
                    strokeWidth=".85"
                    strokeLinecap="round"
                    transform="translate(-.35 -.35)"
                  />
                </svg>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
