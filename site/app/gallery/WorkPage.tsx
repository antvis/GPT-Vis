import { ArrowLeft, ArrowRight, Code2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import Link from '../components/LocaleLink';
import { getTranslator, localeHref, type Locale } from '../lib/i18n';
import { pageMetadata } from '../lib/page-metadata';
import {
  caseSourceHref,
  collectionHref,
  galleryCollections,
  galleryEntries,
  galleryWorks,
  workLocale,
} from './catalog';
import styles from './gallery.module.css';

export const staticParams = () => galleryEntries.map(({ slug }) => ({ slug }));
export function metadataFor(slug: string) {
  const entry = galleryEntries.find((item) => item.slug === slug);
  if (!entry) notFound();
  return pageMetadata({
    locale: workLocale(entry),
    localized: false,
    title: `${entry.title} · ${entry.author.name} | GPT-Vis`,
    description: entry.description,
    path: entry.href,
    type: 'article',
    image: { ...entry.thumbnail, alt: entry.title },
  });
}

export default function Content({ slug, locale }: { slug: string; locale: Locale }) {
  const index = galleryEntries.findIndex((item) => item.slug === slug);
  const Work = galleryWorks[slug];
  if (index < 0 || !Work) notFound();
  const entry = galleryEntries[index];
  const contentLocale = workLocale(entry);
  const collections = galleryCollections.filter((item) => item.cases.includes(slug));
  const t = getTranslator(locale);
  const creator = t('Created by {author}', { author: entry.author.name });
  const origin = 'https://gpt-vis.antv.vision';
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: entry.title,
    headline: entry.title,
    description: entry.description,
    url: `${origin}${localeHref(entry.href, contentLocale)}`,
    inLanguage: contentLocale === 'zh' ? 'zh-CN' : 'en',
    creator: {
      '@type': 'Person',
      name: entry.author.name,
      ...(entry.author.url ? { url: entry.author.url } : {}),
    },
    ...(collections.length
      ? {
          isPartOf: collections.map((collection) => ({
            '@type': 'CollectionPage',
            name: collection.title,
            url: `${origin}${localeHref(collectionHref(collection), contentLocale)}`,
          })),
        }
      : {}),
  };
  return (
    <main className={styles.main}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replaceAll('<', '\\u003c'),
        }}
      />
      <nav className={styles.breadcrumb} aria-label={t('Breadcrumb')}>
        <Link href="/gallery">{t('Gallery')}</Link>
        <span aria-hidden="true">/</span>
        {collections[0] && (
          <>
            <Link href={collectionHref(collections[0])}>{collections[0].title}</Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span aria-current="page" lang={contentLocale}>
          {entry.title}
        </span>
      </nav>
      <header className={`${styles.detailHeader} site-paper-heading`}>
        <h1 className="site-page-title" lang={contentLocale}>
          {entry.title}
        </h1>
        <p className={styles.detailDescription} lang={contentLocale}>
          {entry.description}
        </p>
        {entry.showByline !== false && (
          <div className={styles.detailByline}>
            <a href={caseSourceHref(slug)} className="site-button site-button-secondary">
              <Code2 size={14} aria-hidden="true" />
              {t('View source')}
            </a>
            <span className={styles.detailCreator}>
              {entry.author.url ? <a href={entry.author.url}>{creator}</a> : creator}
            </span>
          </div>
        )}
      </header>
      <div className={styles.workContent} data-gallery-work={slug}>
        <Work locale={locale} />
      </div>
      <section className={styles.workSources} aria-labelledby="work-sources-heading">
        <h2 id="work-sources-heading">{t('Sources and attribution')}</h2>
        <ul>
          {entry.sources.map((source, i) => (
            <li key={i}>
              {source.url ? <a href={source.url}>{source.label}</a> : source.label}
              {source.license && <span> · {source.license}</span>}
            </li>
          ))}
        </ul>
      </section>
      <nav className={styles.workNavigation} aria-label={t('Artwork navigation')}>
        {index > 0 ? (
          <Link href={galleryEntries[index - 1].href}>
            <ArrowLeft size={16} aria-hidden="true" />
            {t('Previous artwork')}
          </Link>
        ) : (
          <span />
        )}
        <Link href="/gallery#artworks-heading">{t('All works')}</Link>
        {index < galleryEntries.length - 1 ? (
          <Link href={galleryEntries[index + 1].href}>
            {t('Next artwork')}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </main>
  );
}
