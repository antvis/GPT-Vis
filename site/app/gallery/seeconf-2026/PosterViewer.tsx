'use client';

import { useTranslation } from '../../components/I18nProvider';
import styles from '../gallery.module.css';
import { ArtworkStage } from './poster/ArtworkStage';
import type { ArtworkPreview } from './poster/preview';

export function PosterViewer({ preview }: { preview: ArtworkPreview }) {
  const t = useTranslation();
  return (
    <section data-gallery-capture className={styles.poster} aria-label={t('Artwork preview')}>
      <ArtworkStage preview={preview} />
    </section>
  );
}
