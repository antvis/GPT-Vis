// 重新抓取 GitHub 公开 API 快照，覆盖 ../data.json
//
// 用法（在本目录下）:
//   node scripts/fetch_data.mjs ../data.json
//
// 环境: Node 18+（内置 fetch），不需要 token。
// 匿名限额 60 次/小时，本脚本会消耗 24 × 2 = 48 次；如果被限流返回 403/429，
// 等重置后再跑，或改成带 Authorization 头的已认证请求。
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

const FETCHED_AT = '2026-12-18';
const HEADERS = {
  'User-Agent': 'gpt-vis-gallery-contributor-snapshot',
  Accept: 'application/vnd.github+json',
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

const repos = [];
for (const repo of REPOS) {
  const meta = await (await get(`https://api.github.com/repos/${repo}`)).json();
  const res = await get(`https://api.github.com/repos/${repo}/contributors?per_page=100&anon=1`);
  const list = await res.json();
  const link = res.headers.get('link') ?? '';
  const lastMatch = link.match(/[?&]page=(\d+)>; rel="last"/);
  const lastPage = lastMatch ? Number(lastMatch[1]) : 1;
  const contributors = (Array.isArray(list) ? list : []).map((c) => ({
    login: c.login ?? c.name ?? 'anonymous',
    type: c.type ?? 'Anonymous',
    contributions: c.contributions,
  }));
  // 贡献者总数由分页 Link 头的最后一页推算（含未关联 GitHub 账号的匿名邮箱条目）。
  const totalContributors =
    lastPage > 1 ? (lastPage - 1) * 100 + contributors.length : contributors.length;

  repos.push({
    repo: meta.full_name,
    stars: meta.stargazers_count,
    archived: meta.archived,
    license: meta.license?.spdx_id ?? null,
    totalContributors,
    contributors,
  });
  console.log(`${repo}\tstars=${meta.stargazers_count}\tcontributors=${totalContributors}`);
  await sleep(400);
}

const out = {
  fetchedAt: FETCHED_AT,
  method:
    'GitHub REST API：/repos/{owner}/{repo} 与 /repos/{owner}/{repo}/contributors?per_page=100&anon=1。贡献数为默认分支上的提交数；贡献者总数由分页 Link 头推算，含未关联 GitHub 账号的匿名邮箱提交者。',
  repos,
};

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(process.argv[2] ? process.argv[2] : resolve(here, '../data.json'));
writeFileSync(target, `${JSON.stringify(out, null, 2)}\n`);
console.log(`written ${target}`);
