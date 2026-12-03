'use client';

import { ArrowUpRight, Search } from 'lucide-react';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import type { GalleryEntry } from '../../content/gallery/types';
import { useTranslation } from '../components/I18nProvider';
import Link from '../components/LocaleLink';
import styles from './gallery.module.css';
import { WorkThumbnail } from './WorkThumbnail';

const batchSize = 24;

export function WorkGrid({ entries }: { entries: GalleryEntry[] }) {
  const t = useTranslation();
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(batchSize);
  const sentinel = useRef<HTMLDivElement>(null);
  const query = useDeferredValue(search.trim().toLocaleLowerCase());
  const matching = entries.filter(
    (entry) =>
      !query ||
      [entry.title, entry.author.name].some((value) => value.toLocaleLowerCase().includes(query)),
  );
  const visible = matching.slice(0, limit);
  const hasMore = matching.length > limit;

  useEffect(() => {
    const element = sentinel.current;
    if (!element || !hasMore || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          setLimit((previous) => previous + batchSize);
        }
      },
      { rootMargin: '0px 0px 480px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [query, limit, hasMore]);

  return (
    <section aria-labelledby="artworks-heading">
      <div className={styles.galleryTools}>
        <div className={styles.galleryHeading}>
          <h2 id="artworks-heading">{t('All works')}</h2>
          <p role="status">
            {t('{count} of {total} artworks', { count: matching.length, total: entries.length })}
          </p>
        </div>
        <label className={styles.search}>
          <Search className="size-4" aria-hidden="true" />
          <span className="sr-only">{t('Search artworks')}</span>
          <input
            type="search"
            value={search}
            placeholder={t('Search titles or authors')}
            onChange={(event) => {
              setSearch(event.target.value);
              setLimit(batchSize);
            }}
          />
        </label>
      </div>
      <div id="gallery-results">
        {visible.length ? (
          // Separate batches keep earlier masonry columns stable when more cards arrive.
          Array.from({ length: Math.ceil(visible.length / batchSize) }, (_, batch) => (
            <ul className={styles.masonry} key={batch}>
              {visible.slice(batch * batchSize, (batch + 1) * batchSize).map((entry) => (
                <li key={entry.slug} data-gallery-card={entry.slug}>
                  <article className={styles.card}>
                    <div className={styles.cardPreview}>
                      <div aria-hidden="true" inert>
                        <WorkThumbnail entry={entry} />
                      </div>
                      <Link
                        href={entry.href}
                        className={styles.cardPreviewLink}
                        aria-label={t('View artwork: {title}', { title: entry.title })}
                      >
                        <span className={styles.cardOpen}>
                          <ArrowUpRight size={18} aria-hidden="true" />
                        </span>
                      </Link>
                    </div>
                    <div className={styles.cardBody}>
                      <h3>
                        <Link href={entry.href}>{entry.title}</Link>
                      </h3>
                      <p className={styles.cardInsight}>{entry.description}</p>
                      <p className={styles.author}>
                        {t('Created by {author}', { author: entry.author.name })}
                      </p>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          ))
        ) : (
          <div className={styles.empty}>
            <p>{t('No artworks match your search.')}</p>
            <button
              type="button"
              className="site-button site-button-secondary"
              onClick={() => {
                setSearch('');
                setLimit(batchSize);
              }}
            >
              {t('Clear search')}
            </button>
          </div>
        )}
      </div>
      {hasMore ? (
        <div ref={sentinel} className={styles.loadMore} data-gallery-load-more>
          <p>{t('Scroll to discover more works')}</p>
          <button
            type="button"
            className="site-button site-button-secondary"
            aria-controls="gallery-results"
            onClick={() => setLimit((previous) => previous + batchSize)}
          >
            {t('Show more artworks')}
          </button>
        </div>
      ) : visible.length ? (
        <p className={styles.galleryEnd} role="status">
          {t('All {count} works are here', { count: matching.length })}
        </p>
      ) : null}
      {entries.length > batchSize && (
        <noscript>
          <nav className={styles.directory} aria-label={t('Browse all artwork links')}>
            <ul>
              {entries.slice(batchSize).map((entry) => (
                <li key={entry.slug}>
                  <Link href={entry.href}>
                    {entry.title} · {t('Created by {author}', { author: entry.author.name })}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </noscript>
      )}
    </section>
  );
}
