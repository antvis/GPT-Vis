import type { GalleryProps } from '../../../content/gallery/types';
import { getTranslator } from '../../lib/i18n';
import styles from '../gallery.module.css';
import { assetRoot, type Work } from './data';
import { datasets } from './gallery-data';
import { createArtworkPreview } from './poster/preview';
import { PosterViewer } from './PosterViewer';

/** Activity-specific implementation, reused by all 77 independent work entries. */
export function SeeConfArtwork({ work, locale = 'en' }: GalleryProps & { work: Work }) {
  const { content } = work;
  const dataset = datasets[content.datasetId];
  const t = getTranslator(locale);
  return (
    <>
      <div className={styles.detailGrid}>
        <PosterViewer preview={createArtworkPreview(work)} />
        <aside className={styles.detailInfo}>
          {content.question && (
            <section>
              <h2>{t('The question')}</h2>
              <p lang="zh">{content.question}</p>
            </section>
          )}
          <section>
            <h2>{t('Artwork details')}</h2>
            <dl className={styles.facts}>
              <div>
                <dt>{t('Artwork ID')}</dt>
                <dd>#{work.id}</dd>
              </div>
              <div>
                <dt>{t('Created')}</dt>
                <dd>
                  <time dateTime={work.createdAt.replace(' ', 'T')}>{work.createdAt}</time>
                </dd>
              </div>
              <div>
                <dt>{t('Poster layout')}</dt>
                <dd>{content.layoutId}</dd>
              </div>
              <div>
                <dt>{t('Chart theme')}</dt>
                <dd>{content.themeId}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
      <details className={styles.archiveResources}>
        <summary>{t('Archive resources')}</summary>
        <p>
          <a href={`${assetRoot}/sources.md`}>{t('Data sources and licenses')}</a>
        </p>
        {dataset.licensed && (
          <p className={styles.sourceLinks}>
            <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a>
            <a href="https://opendatacommons.org/licenses/dbcl/1-0/">DbCL 1.0</a>
          </p>
        )}
      </details>
    </>
  );
}
