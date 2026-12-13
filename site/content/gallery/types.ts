import type { Locale } from '../../app/lib/i18n';

/** Describes the work, not its implementation or the number of charts it contains. */
export interface GalleryMetadata {
  title: string;
  description: string;
  locale?: Locale;
  author: { name: string; url?: string };
  /** Show the detail header's source link and creator credit. Defaults to true. */
  showByline?: boolean;
  tags?: string[];
  sources: { label: string; url?: string; license?: string }[];
}

export interface GalleryProps {
  locale?: Locale;
}

export interface GalleryThumbnail {
  src: string;
  width: number;
  height: number;
}

export interface GalleryEntry extends GalleryMetadata {
  thumbnail: GalleryThumbnail;
  slug: string;
  href: string;
}

export interface GalleryCollection {
  slug: string;
  title: string;
  description: string;
  cases: string[];
  featured?: string[];
}
