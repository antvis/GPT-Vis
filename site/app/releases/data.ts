import catalog from '../../.generated/releases.json';
import type { Locale } from '../lib/i18n';

type Localized = Record<Locale, string>;

export interface ReleaseNote {
  version: string;
  previousVersion: string;
  publishedAt: string;
  title: Localized;
  summary: Localized;
  highlights: {
    id: string;
    title: Localized;
    description: Localized;
    example?: Record<string, unknown>;
    image?: { file: string; alt: Localized; width: number; height: number };
    link?: { path: string; label: Localized };
  }[];
  migration?: { description: Localized; code?: string };
}

export const releases: ReleaseNote[] = catalog;
export const releasePath = (version: string) => `/releases/${version}`;
export const formatDate = (publishedAt: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(publishedAt));
