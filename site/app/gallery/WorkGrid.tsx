'use client';

import { ArrowUpRight, Search } from 'lucide-react';
import { useDeferredValue, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
  const grid = useRef<HTMLUListElement>(null);
  const query = useDeferredValue(search.trim().toLocaleLowerCase());
  const matching = entries.filter(
    (entry) =>
      !query ||
      [entry.title, entry.author.name].some((value) => value.toLocaleLowerCase().includes(query)),
  );
  const visible = matching.slice(0, limit);
  const hasMore = matching.length > limit;

  useLayoutEffect(() => {
    const list = grid.current;
    if (!list) return;
    const cards = Array.from(list.querySelectorAll<HTMLLIElement>(':scope > li'));
    const layout = () => {
      const style = getComputedStyle(list);
      const columns = Number(style.getPropertyValue('--columns'));
      const gap = parseFloat(style.columnGap);
      const bottoms = Array<number>(columns).fill(0);
      const heights = cards.map((card) => card.getBoundingClientRect().height);

      // Placement depends only on preceding cards, so appending never moves them.
      cards.forEach((card, index) => {
        const top = Math.min(...bottoms);
        const column = bottoms.indexOf(top);
        // An absolute grid item with an auto end extends to the container edge.
        card.style.gridColumn = `${column + 1} / ${column + 2}`;
        card.style.top = `${top}px`;
        bottoms[column] += heights[index] + gap;
      });
      list.style.height = `${Math.max(...bottoms)}px`;
    };

    list.dataset.positioned = '';
    layout();
    const observer = new ResizeObserver(layout);
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [entries, query, limit]);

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
          <ul className={styles.masonry} ref={grid}>
            {visible.map((entry) => (
              <li key={entry.slug} data-gallery-card={entry.slug}>
                <article className={styles.card}>
                  <div className={styles.cardPreview}>
                    <div aria-hidden="true" inert>
                      <WorkThumbnail entry={entry} />
                    </div>
                    <Link
                      href={entry.href}
                      prefetch={false}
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
                      <Link href={entry.href} prefetch={false}>
                        {entry.title}
                      </Link>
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
