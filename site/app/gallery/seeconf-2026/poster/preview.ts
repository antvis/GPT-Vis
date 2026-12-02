import type { Work } from '../data';
import { datasets } from '../gallery-data';
import {
  eventLayouts,
  eventThemes,
  type ArtworkConfig,
  type ArtworkTemplate,
  type ArtworkTheme,
} from './artwork-templates';

export interface ArtworkPreview {
  dataset: {
    title: string;
    sourceLabel: string;
    sourceUrl?: string;
    licenseUrl?: string;
  };
  title: string;
  insight: string;
  config: ArtworkConfig;
  template: ArtworkTemplate;
  theme: ArtworkTheme;
  signature: string;
  chartLabel: string;
}

const datasetTitles: Record<string, string> = {
  'china-market-drinks': '常见饮品营养标签',
  'developer-ai-2025': '开发者怎么用 AI',
  'developer-work-life-2025': '程序员的工作与生活',
  'chinese-film-gross': '华语电影全球票房',
  'wikidata-best-picture': '奥斯卡最佳影片',
  'github-open-source': 'GitHub 开源数据',
  'tourism-attractions': '旅游景点与门票报价',
  'olympics-summer-1988-2016': '夏季奥运会运动员',
};

export function createArtworkPreview(work: Work): ArtworkPreview {
  const { content } = work;
  const template = eventLayouts.find((item) => item.id === content.layoutId);
  const theme = eventThemes.find((item) => item.id === content.themeId);
  const dataset = datasets[content.datasetId];
  if (!template || !theme || !dataset)
    throw new Error(`Unknown poster layout, theme, or dataset for artwork ${work.id}`);
  // The poster owns its heading and palette, matching the activity's renderer.
  const config = { ...content.visualization.config };
  delete config.title;
  delete config.subtitle;
  delete config.theme;
  return {
    dataset: {
      title: datasetTitles[content.datasetId],
      sourceLabel: content.sourceLabel,
      sourceUrl: dataset.url,
      ...(dataset.licensed ? { licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/' } : {}),
    },
    title: content.title,
    insight: content.insight,
    config: config as unknown as ArtworkConfig,
    template,
    theme,
    signature: work.authorName,
    chartLabel: content.visualization.chartType,
  };
}
