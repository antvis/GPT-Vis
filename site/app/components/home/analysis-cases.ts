import { methodGroups, type MethodId } from '../../examples/methods/catalog';
import { scenarios } from '../../examples/methods/scenarios';
import { getTranslator, type Locale } from '../../lib/i18n';

// Pick one example per topic on the server. Group marks that explain the same finding.
export function analysisCases(locale: Locale) {
  const t = getTranslator(locale);
  const examples = scenarios(locale);
  const method = (id: MethodId) => {
    const group = methodGroups.find((group) => group.methods.some((m) => m.id === id))!;
    const { name, href } = group.methods.find((m) => m.id === id)!;
    const { question, finding } = examples[id];
    return { id, topic: group.name[locale], title: name[locale], href, question, finding };
  };

  const { annotations: changes, ...picking } = examples['change-point'].json;
  const { annotations: contribution, ...heatmap } = examples['multidimensional-contribution'].json;
  const { annotations: cumulative, ...column } = examples.pareto.json;
  const { annotations: references, ...line } = examples['dynamic-baseline'].json;
  const bounds = references.find((mark) => mark.type === 'rangeOutside')!.range;
  const mean = references.find(
    (mark) => mark.type === 'thresholdY' && !bounds.includes(mark.threshold),
  )!;
  const { annotations: gaps, ...bullet } = examples['benchmark-gap'].json;
  const { annotations: lift, ...bar } = examples['segment-lift'].json;
  const { annotations: trend, ...scatter } = examples['nonlinear-association'].json;
  const plateau = trend.find((mark) => mark.type === 'rangeX')!;

  return [
    {
      ...method('change-point'),
      chart: { ...picking, type: 'area' as const },
      question: t('Did picking times stay lower after Nov 8?'),
      value: '28.8',
      caption: t('min per pick from Nov 8'),
      layers: [
        {
          label: t('Oct 30 spike'),
          marks: changes.filter((m) => m.type === 'point').map((m) => ({ ...m, label: '' })),
        },
        {
          label: t('Shift'),
          marks: changes.filter((m) => m.type === 'event' || m.type === 'rangeX'),
        },
        { label: t('Period means'), marks: changes.filter((m) => m.type === 'thresholdY') },
      ],
    },
    {
      ...method('multidimensional-contribution'),
      chart: heatmap,
      value: String(heatmap.data[0].value),
      caption: t('East online sales (CNY 10k)'),
      layers: [{ label: t('Largest decline'), marks: contribution }],
    },
    {
      ...method('pareto'),
      chart: column,
      value: cumulative[0].label,
      caption: t('of sales from 11 products'),
      finding: t(
        'Rank the products by sales and add up their shares. The first ten reach 79.83%. The eleventh takes the total past 80%.',
      ),
      layers: [{ label: t('Cumulative share'), marks: cumulative }],
    },
    {
      ...method('dynamic-baseline'),
      chart: line,
      value: String(line.data.at(-1)!.value),
      caption: t('orders on Sep 28'),
      finding: t(
        'The previous eight Mondays set a range of 876 to 1,068 orders. The latest Monday fell 65 orders below that range.',
      ),
      layers: [
        {
          // Keep the label off the line so the last observations remain visible on narrow screens.
          label: mean.label,
          marks: [{ ...mean, label: '' }],
        },
        {
          label: t('Bounds'),
          marks: references.filter(
            (mark) =>
              mark.type === 'rangeOutside' ||
              (mark.type === 'thresholdY' && bounds.includes(mark.threshold)),
          ),
        },
        {
          label: t('Anomaly'),
          marks: references.filter((mark) => mark.type === 'thresholdX' || mark.type === 'point'),
        },
      ],
    },
    {
      ...method('benchmark-gap'),
      chart: bullet,
      value: `+${bullet.data[0].gain}`,
      caption: t('potential activations in Chengdu'),
      layers: [{ label: t('Gap and gain'), marks: gaps }],
    },
    {
      ...method('segment-lift'),
      chart: bar,
      value: bar.data[0].lift,
      caption: t('renewal rate for frequent members'),
      layers: [{ label: 'Lift', marks: lift }],
    },
    {
      ...method('nonlinear-association'),
      chart: scatter,
      value: `${plateau.range[0]}%`,
      caption: t('discount at the plateau'),
      finding: t(
        'Group sales by discount and compare the medians. Beyond 24% off, median daily sales stay between 157.8 and 158.8 units.',
      ),
      layers: [
        { label: t('Bin medians'), marks: trend.filter((mark) => mark.type !== 'rangeX') },
        { label: t('Plateau'), marks: [plateau] },
      ],
    },
    {
      ...method('opportunity-impact'),
      chart: examples['opportunity-impact'].json,
      value: '24,800',
      caption: t('CNY in estimated net value'),
      layers: [],
    },
  ];
}

export type AnalysisCase = ReturnType<typeof analysisCases>[number];
