import type { GalleryCollection, GalleryEntry } from '../../content/gallery/types';
import type { Locale } from '../lib/i18n';
import { galleryCollections, galleryEntries, galleryLoaders } from './registry.generated';

export { galleryCollections, galleryEntries, galleryLoaders };
export const workLocale = (entry: GalleryEntry): Locale => entry.locale ?? 'zh';
export const collectionHref = (collection: GalleryCollection) =>
  `/gallery/collections/${collection.slug}`;
export const caseSourceHref = (slug: string) =>
  `https://github.com/antvis/GPT-Vis/tree/ai/site/content/gallery/cases/${slug}`;
