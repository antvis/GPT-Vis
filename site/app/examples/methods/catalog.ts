// Keep AVA's method order and file names so each example links to its own reference.
function method<const Id extends string>(id: Id, en: string, zh: string) {
  return { id, name: { en, zh }, href: `/examples/methods/${id}` };
}

export const methodGroups = [
  {
    id: 'trend',
    name: { en: 'Trends & changes', zh: '趋势与变化' },
    methods: [
      method('significant-change', 'Significant change', '显著变化分析'),
      method('sustained-trend', 'Sustained trend', '持续趋势分析'),
      method('trend-divergence', 'Trend divergence', '趋势分化分析'),
      method('change-point', 'Change point', '变化点分析'),
    ],
  },
  {
    id: 'contribution',
    name: { en: 'Drivers of change', zh: '变化归因与指标拆解' },
    methods: [
      method('change-contribution', 'Change contribution', '变动贡献分析'),
      method('multidimensional-contribution', 'Contribution by dimension', '多维贡献分析'),
      method('recursive-drilldown', 'Recursive drill-down', '递归下钻分析'),
      method('factor-decomposition', 'Factor decomposition', '指标因素拆解'),
      method('structural-effect', 'Mix effect', '结构效应分析'),
      method('entry-exit-decomposition', 'New, lost & retained', '新增流失存量分解'),
    ],
  },
  {
    id: 'distribution',
    name: { en: 'Distribution & concentration', zh: '分布与集中度' },
    methods: [
      method('pareto', 'Pareto analysis', '帕累托分析'),
      method('concentration', 'Concentration', '集中度分析'),
      method('long-tail', 'Long-tail value', '长尾价值分析'),
      method('distribution-pattern', 'Distribution patterns', '特殊分布分析'),
    ],
  },
  {
    id: 'anomaly',
    name: { en: 'Anomaly diagnosis', zh: '异常诊断' },
    methods: [
      method('dynamic-baseline', 'Dynamic baseline', '动态基线异常检测'),
      method('persistent-anomaly', 'Persistent anomaly', '持续异常分析'),
      method('multidimensional-anomaly', 'Anomaly by dimension', '多维异常定位'),
      method('anomaly-impact', 'Anomaly impact', '异常影响量分析'),
    ],
  },
  {
    id: 'opportunity',
    name: { en: 'Opportunities', zh: '机会识别' },
    methods: [
      method('quadrant-analysis', 'Quadrant analysis', '四象限机会分析'),
      method('benchmark-gap', 'Benchmark gap', '基准差距分析'),
      method('input-output-efficiency', 'Input/output efficiency', '投入产出效率分析'),
      method('funnel-bottleneck', 'Funnel bottleneck', '漏斗瓶颈分析'),
    ],
  },
  {
    id: 'segment',
    name: { en: 'Segments', zh: '群体分析' },
    methods: [
      method('subgroup-discovery', 'Subgroup discovery', '特殊子群体发现'),
      method('segment-lift', 'Segment lift', '群体 Lift 分析'),
      method('segment-stability', 'Segment stability', '群体稳定性分析'),
    ],
  },
  {
    id: 'association',
    name: { en: 'Relationships', zh: '关联分析' },
    methods: [
      method('correlation-matrix', 'Correlation matrix', '多变量相关分析'),
      method('nonlinear-association', 'Nonlinear association', '非线性关联分析'),
      method('stratified-association', 'Stratified association', '分层关联分析'),
      method('simpsons-paradox', 'Simpson’s paradox', '辛普森悖论检查'),
    ],
  },
  {
    id: 'scenario',
    name: { en: 'Scenarios', zh: '情景分析' },
    methods: [method('opportunity-impact', 'Opportunity impact', '机会影响量估算')],
  },
];

export const methods = methodGroups.map(({ methods }) => methods).flat();
export type MethodId = (typeof methods)[number]['id'];
