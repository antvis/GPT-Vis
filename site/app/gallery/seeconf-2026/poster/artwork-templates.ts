import type { GPTVisConfig } from '../../../../../src';
import { THEME_PRESETS } from '../../../../../src/theme/presets';

export type ArtworkConfig = Exclude<GPTVisConfig, string>;
export type ArtworkTheme = (typeof THEME_PRESETS)[number];

// Themes own chart appearance. Templates only add composition and decoration.
const artworkTemplates = {
  'gpt-vis': {
    id: 'gpt-vis',
    label: '灵感画布',
    eyebrow: 'A WINDOW INTO DATA',
    note: '这一刻的发现',
  },
  midnight: {
    id: 'midnight',
    label: '午夜放映',
    eyebrow: 'THE MIDNIGHT SCREENING',
    note: '映后手记',
  },
  paper: { id: 'paper', label: '纸上来信', eyebrow: 'THE DATA JOURNAL', note: '编者手记' },
  product: { id: 'product', label: '观察面板', eyebrow: 'A SMALL OBSERVATORY', note: '观察结论' },
  'neon-circuit': {
    id: 'neon-circuit',
    label: '信号终端',
    eyebrow: 'SIGNAL / TERMINAL',
    note: '信号解读',
  },
  'terra-print': {
    id: 'terra-print',
    label: '大地印记',
    eyebrow: 'IMPRESSIONS IN INK',
    note: '印记旁注',
  },
  'mono-signal': {
    id: 'mono-signal',
    label: '制图档案',
    eyebrow: 'ARCHIVE / DATA STUDIES',
    note: '档案摘要',
  },
  'candy-pop': {
    id: 'candy-pop',
    label: '糖果拼贴',
    eyebrow: 'A SWEET LITTLE DISCOVERY',
    note: '今日小发现',
  },
  pop: { id: 'pop', label: '波普宣言', eyebrow: 'LET THE DATA SPEAK', note: '看见了吗？' },
  bauhaus: { id: 'bauhaus', label: '几何实验', eyebrow: 'FORM / DATA / BALANCE', note: '实验札记' },
} as const satisfies Record<string, { id: string; label: string; eyebrow: string; note: string }>;

export type ArtworkTemplateId = keyof typeof artworkTemplates;
export type ArtworkTemplate = (typeof artworkTemplates)[ArtworkTemplateId];
export const eventThemes: ArtworkTheme[] = THEME_PRESETS.map((theme) => ({
  ...theme,
  tokens: {
    ...theme.tokens,
    fontFamily:
      'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
  },
}));
export const eventLayouts = Object.values(artworkTemplates);

export interface ArtworkSignal {
  value: string;
  label: string;
  unit: string;
  kind: '最高值' | '最低值';
}

// Annotations repeat actual chart values without requesting additional model output.
export function artworkSignals(config: ArtworkConfig): ArtworkSignal[] {
  if (!('data' in config) || !Array.isArray(config.data) || !config.data.length) return [];
  const rows: { value: number; label: string }[] = [];
  for (const datum of config.data) {
    if (
      !datum ||
      typeof datum !== 'object' ||
      !('value' in datum) ||
      typeof datum.value !== 'number' ||
      !Number.isFinite(datum.value)
    )
      return [];
    const item = datum as Record<string, unknown>;
    const label =
      config.type === 'sankey'
        ? `${item.source} → ${item.target}`
        : [item.group, item.time ?? item.category ?? item.text ?? item.name]
            .filter((part) => typeof part === 'string')
            .join(' · ');
    if (!label) return [];
    rows.push({ value: datum.value, label });
  }
  const title =
    'axisYTitle' in config && typeof config.axisYTitle === 'string' ? config.axisYTitle : '';
  const unit =
    config.type === 'radar' ? '%' : (title.match(/[（(]([^（）()]{1,8})[）)]/)?.[1] ?? '');
  const maximum = rows.reduce((a, b) => (b.value > a.value ? b : a));
  const minimum = rows.reduce((a, b) => (b.value < a.value ? b : a));
  return [
    {
      value: maximum.value.toLocaleString('zh-CN', { maximumFractionDigits: 2 }),
      label: maximum.label,
      unit,
      kind: '最高值',
    },
    ...(minimum.value === maximum.value
      ? []
      : [
          {
            value: minimum.value.toLocaleString('zh-CN', { maximumFractionDigits: 2 }),
            label: minimum.label,
            unit,
            kind: '最低值' as const,
          },
        ]),
  ];
}
