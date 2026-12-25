import raw from './data.json';

export type RawContributor = {
  login: string;
  type: string;
  contributions: number;
};

type RawRepo = {
  repo: string;
  stars: number;
  archived: boolean;
  license: string | null;
  totalContributors: number;
  contributors: RawContributor[];
};

type RawData = {
  fetchedAt: string;
  method: string;
  repos: RawRepo[];
};

export type CategoryKey = 'web' | 'data' | 'ai' | 'tools' | 'apps';

export const CATEGORIES: { key: CategoryKey; label: string }[] = [
  { key: 'web', label: 'Web 与接口' },
  { key: 'data', label: '数据科学' },
  { key: 'ai', label: 'AI 与 LLM' },
  { key: 'tools', label: '开发工具' },
  { key: 'apps', label: '应用与任务' },
];

export const CATEGORY_LABEL: Record<CategoryKey, string> = Object.fromEntries(
  CATEGORIES.map(({ key, label }) => [key, label]),
) as Record<CategoryKey, string>;

/** 展示名与分类是人工标注，仅用于阅读；所有数值指标由 data.json 现场计算。 */
const REPO_META: Record<string, { name: string; category: CategoryKey }> = {
  'django/django': { name: 'Django', category: 'web' },
  'pallets/flask': { name: 'Flask', category: 'web' },
  'fastapi/fastapi': { name: 'FastAPI', category: 'web' },
  'psf/requests': { name: 'Requests', category: 'web' },
  'encode/httpx': { name: 'HTTPX', category: 'web' },
  'aio-libs/aiohttp': { name: 'aiohttp', category: 'web' },
  'pydantic/pydantic': { name: 'Pydantic', category: 'web' },
  'numpy/numpy': { name: 'NumPy', category: 'data' },
  'pandas-dev/pandas': { name: 'pandas', category: 'data' },
  'scikit-learn/scikit-learn': { name: 'scikit-learn', category: 'data' },
  'matplotlib/matplotlib': { name: 'Matplotlib', category: 'data' },
  'sympy/sympy': { name: 'SymPy', category: 'data' },
  'pytorch/pytorch': { name: 'PyTorch', category: 'ai' },
  'huggingface/transformers': { name: 'Transformers', category: 'ai' },
  'langchain-ai/langchain': { name: 'LangChain', category: 'ai' },
  'pytest-dev/pytest': { name: 'pytest', category: 'tools' },
  'python-poetry/poetry': { name: 'Poetry', category: 'tools' },
  'pypa/pip': { name: 'pip', category: 'tools' },
  'psf/black': { name: 'Black', category: 'tools' },
  'jupyter/notebook': { name: 'Jupyter Notebook', category: 'apps' },
  'streamlit/streamlit': { name: 'Streamlit', category: 'apps' },
  'gradio-app/gradio': { name: 'Gradio', category: 'apps' },
  'scrapy/scrapy': { name: 'Scrapy', category: 'apps' },
  'celery/celery': { name: 'Celery', category: 'apps' },
};

export type Tier = 'high' | 'mid' | 'low';

export const TIER_LABEL: Record<Tier, string> = {
  high: '高度集中',
  mid: '较集中',
  low: '相对分散',
};

export type RepoStats = {
  /** owner/name，作为稳定键 */
  slug: string;
  name: string;
  category: CategoryKey;
  stars: number;
  /** contributors 分页统计的贡献者总数（含匿名邮箱提交者；末页读取实际条数） */
  contributorCount: number;
  license: string | null;
  archived: boolean;
  /** 前 100 名里可识别的 GitHub 账号（剔除机器人） */
  accounts: { login: string; contributions: number }[];
  /** 前 100 名内上述账号的提交数合计，作为占比分母 */
  accounted: number;
  /** 第 1 名与前 10 名分别占 accounted 的比例，0–1 */
  top1Share: number;
  top5Share: number;
  top10Share: number;
  tier: Tier;
};

/**
 * 口径：
 * - 只保留 GitHub 账号（type === 'User'）；匿名邮箱条目与机器人不计入占比。
 * - 机器人判定：type === 'Bot'，或登录名以 bot / bot[bot] 结尾（例如 pytorchmergebot）。
 * - 占比分母 = 前 100 名内剩余账号的提交数合计；所有项目用同一分母定义，便于横向比较。
 */
const isBot = (c: RawContributor) => c.type === 'Bot' || /bot(\[.*\])?$/i.test(c.login);
const isHumanAccount = (c: RawContributor) => c.type === 'User' && !isBot(c);

const toTier = (share: number): Tier => (share >= 0.85 ? 'high' : share >= 0.7 ? 'mid' : 'low');

const data = raw as unknown as RawData;

export const fetchedAt = data.fetchedAt;
export const methodNote = data.method;

export const repos: RepoStats[] = data.repos.map((repo) => {
  const meta = REPO_META[repo.repo] ?? { name: repo.repo.split('/')[1], category: 'apps' as const };
  const accounts = repo.contributors.filter(isHumanAccount).map(({ login, contributions }) => ({
    login,
    contributions,
  }));
  const accounted = accounts.reduce((sum, account) => sum + account.contributions, 0);
  const share = (n: number) =>
    accounted > 0
      ? accounts.slice(0, n).reduce((sum, account) => sum + account.contributions, 0) / accounted
      : 0;
  const top10Share = share(10);
  return {
    slug: repo.repo,
    name: meta.name,
    category: meta.category,
    stars: repo.stars,
    contributorCount: repo.totalContributors,
    license: repo.license,
    archived: repo.archived,
    accounts,
    accounted,
    top1Share: share(1),
    top5Share: share(5),
    top10Share,
    tier: toTier(top10Share),
  };
});

export const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

export const byContributorScale = [...repos].sort(
  (a, b) => a.contributorCount - b.contributorCount,
);
