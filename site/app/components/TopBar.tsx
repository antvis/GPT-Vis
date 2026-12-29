'use client';

import { useTranslation } from './I18nProvider';

import { BookOpen, House, Images, LayoutGrid, Menu, Palette, Tag } from 'lucide-react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useSyncExternalStore } from 'react';
import { stripLocale } from '../lib/i18n';
import { GithubIcon } from './GithubIcon';
import { LanguageSwitch } from './LanguageSwitch';
import Link from './LocaleLink';

const links = [
  { href: '/', label: 'Home', icon: House },
  { href: '/examples', label: 'Examples', icon: LayoutGrid },
  { href: '/gallery', label: 'Gallery', icon: Images },
  { href: '/docs', label: 'Docs', icon: BookOpen },
];

function subscribeToScroll(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true });
  return () => window.removeEventListener('scroll', onChange);
}

const isScrolled = () => window.scrollY > 12;
const serverIsScrolled = () => false;

export function TopBar({ releaseVersion }: { releaseVersion?: string }) {
  const t = useTranslation();
  const pathname = stripLocale(usePathname());
  const scrolled = useSyncExternalStore(subscribeToScroll, isScrolled, serverIsScrolled);
  const current = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const onReleases = pathname === '/releases' || pathname.startsWith('/releases/');
  return (
    <>
      <header className="site-header" data-blended={(pathname === '/' || onReleases) && !scrolled}>
        <div className="site-header-inner">
          <div className="site-brand-group">
            <Link href="/" className="site-brand" aria-label={t('GPT-Vis home')}>
              <Image src="/gpt-vis-logo.png" alt="" width={32} height={32} />
              <strong>GPT-Vis</strong>
            </Link>
            <div className="site-release-meta">
              {releaseVersion && <span className="site-release-version">{releaseVersion}</span>}
              <Link
                href="/releases"
                className="site-icon-link"
                title={t('Release notes')}
                aria-label={t('Release notes')}
                aria-current={pathname === '/releases' ? 'page' : undefined}
              >
                <Tag className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <nav className="site-desktop-nav" aria-label={t('Home navigation')}>
            <Link href="/" aria-current={current('/') ? 'page' : undefined}>
              <House className="size-3.5" aria-hidden="true" />
              {t('Home')}{' '}
            </Link>
          </nav>
          <div className="site-header-tools">
            <nav className="site-resource-nav" aria-label={t('Examples and documentation')}>
              {links.slice(1).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current(item.href) ? 'page' : undefined}
                >
                  <item.icon className="size-3.5" aria-hidden="true" />
                  {t(item.label)}
                </Link>
              ))}
            </nav>
            <Link
              href="/themes"
              className="site-icon-link"
              aria-label={t('Theme Studio')}
              title={t('Theme Studio')}
              aria-current={pathname === '/themes' ? 'page' : undefined}
            >
              <Palette className="size-[18px]" aria-hidden="true" />
            </Link>
            <LanguageSwitch />
            <a
              href="https://github.com/antvis/GPT-Vis"
              className="site-icon-link"
              aria-label={t('GPT-Vis on GitHub')}
              title="GitHub"
              target="_blank"
              rel="noopener noreferrer"
            >
              <GithubIcon className="size-[18px]" aria-hidden="true" />
            </a>
          </div>
          <details className="site-mobile-nav" key={pathname}>
            <summary aria-label={t('Navigation menu')}>
              <Menu className="size-5" aria-hidden="true" />
            </summary>
            <nav aria-label={t('Mobile navigation')}>
              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current(item.href) ? 'page' : undefined}
                >
                  <item.icon className="size-4" aria-hidden="true" />
                  {t(item.label)}
                </Link>
              ))}
              <Link href="/releases" aria-current={pathname === '/releases' ? 'page' : undefined}>
                <Tag className="size-4" aria-hidden="true" />
                {t('Release notes')}
              </Link>
            </nav>
          </details>
        </div>
      </header>
      <div className="site-header-space" aria-hidden="true" />
    </>
  );
}
