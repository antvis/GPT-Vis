import { ArrowUpRight, Lightbulb } from 'lucide-react';
import { notFound } from 'next/navigation';
import { Breadcrumb } from '../../../components/Breadcrumb';
import { ChartExample } from '../../../components/ChartExample';
import Link from '../../../components/LocaleLink';
import { getTranslator, type Locale } from '../../../lib/i18n';
import { pageMetadata } from '../../../lib/page-metadata';
import { ExampleDetailHeading, ExamplePagination } from '../../components/ExampleGuide';
import { chartIcons } from '../../exampleIcons';
import { groupedExamplesData } from '../../examplesData';
import { annotationHref, annotationsData } from '../../examplesData/annotations';
import { methodGroups, methods } from '../catalog';
import { scenarios } from '../scenarios';

export const generateStaticParams = () => methods.map(({ id }) => ({ method: id }));
type Props = { params: Promise<{ method: string }> };

async function resolveMethod({ params }: Props, locale: Locale) {
  const { method } = await params;
  const entry = methods.find((m) => m.id === method);
  if (!entry) notFound();
  return { entry, ...scenarios(locale)[entry.id] };
}

export async function pageMetadataFor(props: Props, locale: Locale) {
  const { entry, question } = await resolveMethod(props, locale);
  return pageMetadata({
    locale,
    title: `${entry.name[locale]} | GPT-Vis`,
    description: question,
    path: entry.href,
    type: 'article',
  });
}

export default async function Content({ locale, ...props }: Props & { locale: Locale }) {
  const scenario = await resolveMethod(props, locale);
  const { entry, question, finding, json } = scenario;
  const evidence = 'evidence' in scenario ? scenario.evidence : undefined;
  const t = getTranslator(locale);
  const group = methodGroups.find((group) => group.methods.some((m) => m.id === entry.id))!;
  const index = methods.indexOf(entry);
  const adjacent = (i: number) =>
    methods[i] && { title: methods[i].name[locale], href: methods[i].href };
  const plots =
    json.type === 'concat' ? json.charts : json.type === 'facet' ? [json.chart] : [json];
  const types = new Set<string>([json.type, ...plots.map((p) => p.type)]);
  if (evidence) types.add('table');
  const charts = groupedExamplesData
    .flatMap((group) => group.charts)
    .filter((c) => types.has(c.galleryJson.type));
  const Icon = chartIcons[charts.find((c) => c.galleryJson.type === json.type)!.id];
  const annotations = new Set(
    plots.flatMap((plot) => ('annotations' in plot ? plot.annotations.map((a) => a.type) : [])),
  );
  const reference = `https://github.com/antvis/AVA/blob/6bdaf65b5b74621ab9c13d635fae53370486654f/skills/ava/references/analysis/methods/${group.id}/${entry.id}.md`;
  return (
    <main className="examples-main example-detail" id="examples-content">
      <Breadcrumb
        items={[
          { label: t('Examples'), href: '/examples' },
          { label: t('Analysis methods'), href: '/examples/methods' },
          { label: entry.name[locale] },
        ]}
      />
      <ExampleDetailHeading
        eyebrow={`M${String(index + 1).padStart(2, '0')} · ${group.name[locale]}`}
        title={entry.name[locale]}
        description={question}
        icon={<Icon />}
      />
      <nav className="example-section-links" aria-label={t('Charts and annotations')}>
        {charts.map((c) => (
          <Link key={c.id} href={`/examples/${c.id}`}>
            {t(c.name)}
          </Link>
        ))}
        {[...annotations].map((type) => {
          const guide = annotationsData.examples.find((a) => a.type === type);
          return (
            <Link
              key={type}
              href={guide ? annotationHref(guide.type) : '/docs/annotations#drawing-primitives'}
            >
              <code>{type}</code>
            </Link>
          );
        })}
        <a href={reference}>
          {t('Method reference on AVA')}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </nav>
      <ChartExample chartId={entry.id} title={entry.name[locale]} json={json} />
      {evidence && (
        <div className="mt-6">
          <ChartExample
            chartId={`${entry.id}-evidence`}
            title={t('Supporting data')}
            json={evidence}
          />
        </div>
      )}
      <section className="example-use-cases mt-6">
        <div className="example-use-cases-label">
          <Lightbulb className="size-4" aria-hidden="true" />
          <h2>{t('What the chart shows')}</h2>
        </div>
        <div className="text-sm leading-7">
          <p>{finding}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {t('AVA provides the analysis methods. GPT-Vis visualizes the results.')}
          </p>
        </div>
      </section>
      <ExamplePagination
        kind="methods"
        locale={locale}
        previous={adjacent(index - 1)}
        next={adjacent(index + 1)}
      />
    </main>
  );
}
