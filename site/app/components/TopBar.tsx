'use client';

import { useTranslation } from './I18nProvider';

import { BookOpen, House, Images, LayoutGrid, Menu, Palette } from 'lucide-react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useSyncExternalStore } from 'react';
import packageInfo from '../../../package.json';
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

export function TopBar() {
  const t = useTranslation();
  const pathname = stripLocale(usePathname());
  const scrolled = useSyncExternalStore(subscribeToScroll, isScrolled, serverIsScrolled);
  const current = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  return (
    <>
      <header className="site-header" data-blended={pathname === '/' && !scrolled}>
        <div className="site-header-inner">
          <Link href="/" className="site-brand" aria-label={t('GPT-Vis home')}>
            <Image src="/gpt-vis-logo.png" alt="" width={32} height={32} />
            <strong>GPT-Vis</strong>
            <span>{packageInfo.version}</span>
          </Link>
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
            </nav>
          </details>
        </div>
      </header>
      <div className="site-header-space" aria-hidden="true" />
    </>
  );
}
