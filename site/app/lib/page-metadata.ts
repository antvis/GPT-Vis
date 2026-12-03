import type { Metadata } from 'next';
import { getTranslator, localeHref, type Locale } from './i18n';

const origin = 'https://gpt-vis.antv.vision';
const defaultImage = { src: '/gpt-vis-logo.png', width: 512, height: 512, alt: 'GPT-Vis' };

export function pageMetadata({
  title,
  description,
  path,
  type = 'website',
  locale = 'en',
  localized = true,
  image = defaultImage,
}: {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  locale?: Locale;
  localized?: boolean;
  image?: { src: string; width: number; height: number; alt: string };
}): Metadata {
  if (localized) {
    const t = getTranslator(locale);
    title = t(title);
    description = t(description);
  }
  const url = new URL(localeHref(path, locale), origin).href;
  const { src, ...imageDetails } = image;
  const shareImage = { url: new URL(src, origin).href, ...imageDetails };
  return {
    title,
    description,
    alternates: {
      canonical: url,
      ...(localized && {
        languages: {
          en: new URL(localeHref(path, 'en'), origin).href,
          'zh-CN': new URL(localeHref(path, 'zh'), origin).href,
          'x-default': new URL(localeHref(path, 'en'), origin).href,
        },
      }),
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'GPT-Vis',
      locale: locale === 'zh' ? 'zh_CN' : 'en_US',
      type,
      images: [shareImage],
    },
    twitter: { card: 'summary', title, description, images: [shareImage.url] },
  };
}
