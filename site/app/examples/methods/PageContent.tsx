import { ArrowDown, ChartSpline } from 'lucide-react';
import { Breadcrumb } from '../../components/Breadcrumb';
import { ChartPreview } from '../../components/ChartPreview';
import { getTranslator, type Locale } from '../../lib/i18n';
import { pageMetadata } from '../../lib/page-metadata';
import { ExampleCard } from '../components/ExampleCard';
import { ExampleDetailHeading } from '../components/ExampleGuide';
import { LibraryNavigation } from '../components/LibraryNavigation';
import { chartIcons } from '../exampleIcons';
import { groupedExamplesData } from '../examplesData';
import { methodGroups, methods } from './catalog';
import { scenarios } from './scenarios';

const description = (locale: Locale) =>
  getTranslator(locale)(
    'Explore {count} analysis scenarios, from spotting a shift in a trend to explaining why a comparison reverses.',
    { count: methods.length },
  );
export const pageMetadataFor = (locale: Locale) =>
  pageMetadata({
    locale,
    title: 'Analysis methods | GPT-Vis',
    description: description(locale),
    path: '/examples/methods',
  });

export default function Content({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  const examples = scenarios(locale);
  const charts = groupedExamplesData.flatMap((group) => group.charts);
  return (
    <main className="examples-main method-gallery" id="examples-content">
      <Breadcrumb
        items={[{ label: t('Examples'), href: '/examples' }, { label: t('Analysis methods') }]}
      />
      <LibraryNavigation active="methods" locale={locale} />
      <ExampleDetailHeading
        eyebrow="AVA × GPT-Vis"
        title={t('Analysis methods')}
        description={description(locale)}
        icon={<ChartSpline />}
      />
      <nav className="examples-category-links" aria-label={t('Analysis by topic')}>
        {methodGroups.map((group) => (
          <a key={group.id} href={`#${group.id}`}>
            {group.name[locale]}
            <span>{group.methods.length}</span>
            <ArrowDown className="size-3.5" aria-hidden="true" />
          </a>
        ))}
      </nav>
      <div className="examples-groups">
        {methodGroups.map((group, index) => (
          <section
            className="examples-group"
            id={group.id}
            key={group.id}
            aria-labelledby={`${group.id}-heading`}
          >
            <div className="examples-group-heading">
              <span className="examples-group-number">{String(index + 1).padStart(2, '0')}</span>
              <h2 id={`${group.id}-heading`}>
                {group.name[locale]}
                <span>{group.methods.length}</span>
              </h2>
            </div>
            <div className="examples-grid">
              {group.methods.map(({ id, name, href }) => {
                const { finding, json } = examples[id];
                const chart = charts.find((c) => c.galleryJson.type === json.type)!;
                const Icon = chartIcons[chart.id];
                return (
                  <ExampleCard
                    key={id}
                    id={id}
                    href={href}
                    title={name[locale]}
                    description={finding}
                    action={t('View analysis')}
                    icon={<Icon className="size-4" aria-hidden="true" />}
                    category={
                      json.type === 'concat' || json.type === 'facet' ? 'multi-panel' : group.id
                    }
                    preview={
                      <ChartPreview
                        deferUntilVisible
                        chartId={id}
                        json={json}
                        className="example-gallery-chart"
                      />
                    }
                  />
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
