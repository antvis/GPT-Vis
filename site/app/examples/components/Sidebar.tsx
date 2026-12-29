'use client';

import { useLocale, useTranslation } from '../../components/I18nProvider';
import { localeHref } from '../../lib/i18n';

import { ArrowUpRight, Braces, ChartSpline, ChevronDown, LayoutGrid, Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import Link from '../../components/LocaleLink';
import { cn } from '../../lib/cn';
import { annotationIcons } from '../annotationIcons';
import { chartIcons } from '../exampleIcons';
import { basicExampleCount, groupedExamplesData, panelExampleGroup } from '../examplesData';
import { annotationGroups, annotationHref, annotationsData } from '../examplesData/annotations';
import { methodGroups, methods } from '../methods/catalog';

const HEADER_OFFSET = 88;
const libraries = {
  charts: groupedExamplesData.map((group) => ({
    id: group.id,
    name: group.title,
    items: group.charts.map(({ id, name }) => ({
      id,
      name,
      href: `/examples/${id}`,
      Icon: chartIcons[id],
    })),
  })),
  annotations: annotationGroups.map((group) => ({
    id: group.id,
    name: group.name,
    items: group.types.map((id) => ({
      id,
      name: id,
      href: annotationHref(id),
      Icon: annotationIcons[id],
    })),
  })),
  methods: methodGroups.map((group) => ({
    id: group.id,
    name: group.name,
    items: group.methods.map((method) => ({ ...method, Icon: undefined })),
  })),
};

interface SidebarProps {
  library?: keyof typeof libraries;
  activeId?: string;
  onClick?: (id: string) => void;
}

export function Sidebar({
  library = 'charts',
  activeId: controlledActiveId,
  onClick,
}: SidebarProps) {
  const t = useTranslation();
  const locale = useLocale();
  const groups = libraries[library];
  const isAnalysis = library === 'annotations';
  const isMethods = library === 'methods';
  const isControlled = controlledActiveId !== undefined;
  const [scrollActiveId, setScrollActiveId] = useState('');
  const activeId = controlledActiveId ?? scrollActiveId;

  useEffect(() => {
    if (isControlled) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setScrollActiveId(entry.target.id);
        });
      },
      { rootMargin: `-${HEADER_OFFSET}px 0px -60% 0px`, threshold: 0 },
    );
    for (const group of groups)
      for (const { id } of group.items) {
        const element = document.getElementById(id);
        if (element) observer.observe(element);
      }
    return () => observer.disconnect();
  }, [isControlled, groups]);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
      return;
    event.preventDefault();
    event.currentTarget.closest('details')?.removeAttribute('open');
    if (onClick) {
      onClick(id);
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      const top = element.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top, behavior: reduceMotion ? 'instant' : 'smooth' });
      history.pushState(null, '', `#${id}`);
    }
  };

  const menu = (
    <>
      <div className="examples-sidebar-libraries">
        <Link href="/examples" aria-current={library === 'charts' ? 'page' : undefined}>
          <LayoutGrid className="size-4" aria-hidden="true" />
          <span>{t('Visualizations')}</span>
          <b>
            {basicExampleCount} + {panelExampleGroup.charts.length}
          </b>
        </Link>
        <Link href="/examples/annotations" aria-current={isAnalysis ? 'page' : undefined}>
          <Braces className="size-4" aria-hidden="true" />
          <span>{t('Analysis annotations')}</span>
          <b>{annotationsData.examples.length}</b>
        </Link>
        <Link href="/examples/methods" aria-current={isMethods ? 'page' : undefined}>
          <ChartSpline className="size-4" aria-hidden="true" />
          <span>{t('Analysis methods')}</span>
          <b>{methods.length}</b>
        </Link>
      </div>
      <nav
        className="examples-sidebar-nav"
        aria-label={t(
          isMethods ? 'Analysis methods' : isAnalysis ? 'Analysis annotations' : 'Chart types',
        )}
      >
        {groups.map((group) => {
          const title = typeof group.name === 'string' ? t(group.name) : group.name[locale];
          return (
            <section key={group.id}>
              <h2>
                {library === 'charts' ? (
                  title
                ) : (
                  <Link href={isControlled ? `/examples/${library}#${group.id}` : `#${group.id}`}>
                    {title}
                  </Link>
                )}
                <span>{group.items.length}</span>
              </h2>
              {group.items.map(({ id, name, href, Icon }) => (
                <a
                  key={id}
                  href={isControlled ? localeHref(href, locale) : `#${id}`}
                  className={cn('examples-sidebar-link', activeId === id && 'is-active')}
                  aria-current={activeId === id ? (isControlled ? 'page' : 'location') : undefined}
                  onClick={(event) => handleClick(event, id)}
                >
                  {Icon && <Icon className="size-4" aria-hidden="true" />}
                  <span>{typeof name === 'string' ? t(name) : name[locale]}</span>
                </a>
              ))}
            </section>
          );
        })}
      </nav>
      <div className="examples-sidebar-footer">
        <Braces className="size-4" aria-hidden="true" />
        <strong>{t('Start with your own data.')}</strong>
        <Link href="/docs/quickstart">
          {t('SDK quickstart')} <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
        <Link href="/docs/agent-skill">
          {t('Install the Agent Skill')} <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </>
  );

  return (
    <>
      <aside className="examples-sidebar">{menu}</aside>
      <details className="examples-mobile-menu" key={controlledActiveId}>
        <summary>
          <Menu className="size-4" aria-hidden="true" />
          {t(
            isMethods
              ? 'Browse analysis methods'
              : isAnalysis
                ? 'Browse analysis capabilities'
                : 'Browse chart types',
          )}{' '}
          <ChevronDown className="size-4" aria-hidden="true" />
        </summary>
        <div>{menu}</div>
      </details>
    </>
  );
}
