import Image from 'next/image';
import type { GalleryEntry } from '../../content/gallery/types';
import styles from './gallery.module.css';

/** One generated image of the complete work; no second author-maintained layout. */
export function WorkThumbnail({ entry, eager = false }: { entry: GalleryEntry; eager?: boolean }) {
  const thumbnail = entry.thumbnail;
  if (!thumbnail) return <div className={styles.thumbnailPending} aria-label={entry.title} />;
  return (
    <Image
      src={thumbnail.src}
      width={thumbnail.width}
      height={thumbnail.height}
      alt={entry.title}
      loading={eager ? 'eager' : 'lazy'}
      draggable={false}
      className={styles.workThumbnail}
      data-work-thumbnail={entry.slug}
    />
  );
}
