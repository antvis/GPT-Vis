// 重新抓取 GitHub 公开 API 快照，覆盖 ../data.json
//
// 用法（在本目录下）:
//   node scripts/fetch_data.mjs ../data.json
//
// 环境: Node 18+（内置 fetch），不需要 token。
// 请求数: 仓库元信息走 /search/repositories 批量查询（每批 8 个，共 3 次搜索请求）；
// 贡献者每个项目 1 次首页，末页不是首页时再读 1 次末页，最多 24 × 2 = 48 次核心请求。
// 匿名配额为核心 60 次/小时、搜索 10 次/分钟，正常一次可以跑完；若返回 403/429，
// 等配额重置后再跑，或设置环境变量 GITHUB_TOKEN 使用已认证请求。
//
// 注意: data.json 是提交的静态快照，页面渲染只读该文件，不会在站点运行时请求 GitHub。
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPOS = [
  'django/django',
  'pallets/flask',
  'fastapi/fastapi',
  'psf/requests',
  'encode/httpx',
  'aio-libs/aiohttp',
  'pydantic/pydantic',
  'numpy/numpy',
  'pandas-dev/pandas',
  'scikit-learn/scikit-learn',
  'matplotlib/matplotlib',
  'sympy/sympy',
  'pytorch/pytorch',
  'huggingface/transformers',
  'langchain-ai/langchain',
  'pytest-dev/pytest',
  'python-poetry/poetry',
  'pypa/pip',
  'jupyter/notebook',
  'streamlit/streamlit',
  'gradio-app/gradio',
  'psf/black',
  'scrapy/scrapy',
  'celery/celery',
];

const PER_PAGE = 100;
const META_BATCH = 8; // 每批 8 个 repo: 限定符，避免超过搜索查询长度上限
const FETCHED_AT = new Date().toISOString().slice(0, 10);
const TOKEN = process.env.GITHUB_TOKEN;
const HEADERS = {
  'User-Agent': 'gpt-vis-gallery-contributor-snapshot',
  Accept: 'application/vnd.github+json',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function get(url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { headers: HEADERS });
      if (res.status === 403 || res.status === 429) {
        throw new Error(`GitHub rate limit or forbidden (${res.status}): ${await res.text()}`);
      }
      if (!res.ok) throw new Error(`GitHub API ${res.status}: ${url}`);
      return res;
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchReposMeta(repos) {
  const map = new Map();
  for (let i = 0; i < repos.length; i += META_BATCH) {
    const batch = repos.slice(i, i + META_BATCH);
    const q = batch.map((repo) => `repo:${repo}`).join(' ');
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&per_page=100`;
    const result = await (await get(url)).json();
    for (const item of result.items ?? []) {
      map.set(item.full_name.toLowerCase(), item);
    }
    await sleep(2000); // 搜索接口匿名限额 10 次/分钟
  }
  // 搜索索引偶尔漏项时，回退到单个仓库接口
  for (const repo of repos) {
    if (map.has(repo.toLowerCase())) continue;
    const meta = await (await get(`https://api.github.com/repos/${repo}`)).json();
    map.set(meta.full_name.toLowerCase(), meta);
  }
  return map;
}

async function fetchContributors(repo) {
  const base = `https://api.github.com/repos/${repo}/contributors?per_page=${PER_PAGE}&anon=1`;
  const firstRes = await get(base);
  const first = await firstRes.json();
  const page = Array.isArray(first) ? first : [];
  const link = firstRes.headers.get('link') ?? '';
  const lastMatch = link.match(/[?&]page=(\d+)>;\s*rel="last"/);
  const lastPage = lastMatch ? Number(lastMatch[1]) : 1;

  let lastRows = page.length;
  if (lastPage > 1) {
    // 必须读实际末页的行数：末页通常不满 100 条，不能默认满页。
    const lastRes = await get(`${base}&page=${lastPage}`);
    const lastList = await lastRes.json();
    if (!Array.isArray(lastList)) {
      throw new Error(`contributors last page is not a list: ${repo} page=${lastPage}`);
    }
    lastRows = lastList.length;
  }
  return { page, lastPage, lastRows, total: (lastPage - 1) * PER_PAGE + lastRows };
}

const metaByRepo = await fetchReposMeta(REPOS);
const repos = [];
for (const repo of REPOS) {
  const meta = metaByRepo.get(repo.toLowerCase());
  if (!meta) throw new Error(`missing repository metadata: ${repo}`);
  const { page, lastPage, lastRows, total } = await fetchContributors(repo);
  const contributors = page.map((c) => ({
    login: c.login ?? c.name ?? 'anonymous',
    type: c.type ?? 'Anonymous',
    contributions: c.contributions,
  }));

  repos.push({
    repo: meta.full_name,
    stars: meta.stargazers_count,
    archived: meta.archived,
    license: meta.license?.spdx_id ?? null,
    totalContributors: total,
    contributors,
  });
  console.log(
    `${repo}\tstars=${meta.stargazers_count}\tcontributors=${total}\t(lastPage=${lastPage}, lastRows=${lastRows})`,
  );
  await sleep(400);
}

const out = {
  fetchedAt: FETCHED_AT,
  method:
    'GitHub REST API：/search/repositories（仓库 Star、许可与归档状态）与 /repos/{owner}/{repo}/contributors?per_page=100&anon=1（贡献者分页）。贡献数为默认分支上的提交数；贡献者总数按 Link 头定位实际末页并读取末页条数计算：(末页 - 1) × 100 + 末页条数，含未关联 GitHub 账号的匿名邮箱提交者。',
  repos,
};

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(process.argv[2] ? process.argv[2] : resolve(here, '../data.json'));
writeFileSync(target, `${JSON.stringify(out, null, 2)}\n`);
console.log(`written ${target}`);
