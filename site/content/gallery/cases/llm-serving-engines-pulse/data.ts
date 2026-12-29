export interface EngineProfile {
  name: string;
  repo: string;
  repoUrl: string;
  releasesUrl: string;
  positioning: string;
  language: string;
  license: string;
  stars: number;
  forks: number;
  openIssues: number;
}

export interface MonthlyReleaseRecord {
  monthIndex: number;
  month: string;
  engine: string;
  releases: number;
  stableReleases: number;
  prereleases: number;
  tags: readonly string[];
}

export const SNAPSHOT_DATE = '2026-12-16';
export const RELEASE_TIME_FIELD = 'published_at';
export const RELEASE_TIMEZONE = 'UTC';

export const months = [
  '2026-01',
  '2026-02',
  '2026-03',
  '2026-04',
  '2026-05',
  '2026-06',
  '2026-07',
  '2026-08',
  '2026-09',
  '2026-10',
  '2026-11',
] as const;

export const engineProfiles: EngineProfile[] = [
  {
    name: 'Ollama',
    repo: 'ollama/ollama',
    repoUrl: 'https://github.com/ollama/ollama',
    releasesUrl: 'https://github.com/ollama/ollama/releases',
    positioning: '本地与桌面端一键推理',
    language: 'Go',
    license: 'MIT',
    stars: 190388,
    forks: 19645,
    openIssues: 5211,
  },
  {
    name: 'vLLM',
    repo: 'vllm-project/vllm',
    repoUrl: 'https://github.com/vllm-project/vllm',
    releasesUrl: 'https://github.com/vllm-project/vllm/releases',
    positioning: '高吞吐大模型服务引擎',
    language: 'Python',
    license: 'Apache-2.0',
    stars: 98957,
    forks: 26329,
    openIssues: 12805,
  },
  {
    name: 'SGLang',
    repo: 'sgl-project/sglang',
    repoUrl: 'https://github.com/sgl-project/sglang',
    releasesUrl: 'https://github.com/sgl-project/sglang/releases',
    positioning: '结构化生成与多模态服务',
    language: 'Python',
    license: 'Apache-2.0',
    stars: 39910,
    forks: 11637,
    openIssues: 8982,
  },
  {
    name: 'TensorRT-LLM',
    repo: 'NVIDIA/TensorRT-LLM',
    repoUrl: 'https://github.com/NVIDIA/TensorRT-LLM',
    releasesUrl: 'https://github.com/NVIDIA/TensorRT-LLM/releases',
    positioning: 'NVIDIA GPU 编译加速 SDK',
    language: 'Python/C++',
    license: 'Apache-2.0',
    stars: 15280,
    forks: 3039,
    openIssues: 2223,
  },
];

export const engines = engineProfiles.map((e) => e.name);

interface MonthlyReleaseAuditEntry {
  prereleases: number;
  tags: readonly string[];
}

/**
 * 2026-01 至 2026-11 全部非草稿（draft=false）GitHub Releases 明细，
 * 按 published_at（UTC，YYYY-MM）归月，包含 prerelease=true 及 RC 标签，便于逐月复算。
 */
const releaseAuditMatrix: Record<string, readonly MonthlyReleaseAuditEntry[]> = {
  Ollama: [
    // 2026-01: total=7, stable=7, prerelease=0
    {
      prereleases: 0,
      tags: ['v0.14.0', 'v0.14.1', 'v0.14.2', 'v0.14.3', 'v0.15.0', 'v0.15.1', 'v0.15.2'],
    },
    // 2026-02: total=13, stable=13, prerelease=0
    {
      prereleases: 0,
      tags: [
        'v0.15.3',
        'v0.15.4',
        'v0.15.5',
        'v0.15.6',
        'v0.16.0',
        'v0.16.1',
        'v0.16.2',
        'v0.16.3',
        'v0.17.0',
        'v0.17.1',
        'v0.17.2',
        'v0.17.3',
        'v0.17.4',
      ],
    },
    // 2026-03: total=10, stable=10, prerelease=0
    {
      prereleases: 0,
      tags: [
        'v0.17.5',
        'v0.17.6',
        'v0.17.7',
        'v0.17.8-rc4',
        'v0.18.0',
        'v0.18.1',
        'v0.18.2',
        'v0.18.3',
        'v0.18.4-rc0',
        'v0.19.0',
      ],
    },
    // 2026-04: total=14, stable=13, prerelease=1
    {
      prereleases: 1,
      tags: [
        'v0.20.0',
        'v0.20.1',
        'v0.20.2',
        'v0.20.3',
        'v0.20.4',
        'v0.20.5',
        'v0.20.6',
        'v0.20.7',
        'v0.21.0',
        'v0.21.1',
        'v0.21.2',
        'v0.21.3-rc0',
        'v0.22.0',
        'v0.22.1',
      ],
    },
    // 2026-05: total=7, stable=7, prerelease=0
    {
      prereleases: 0,
      tags: ['v0.23.0', 'v0.23.1', 'v0.23.2', 'v0.23.3', 'v0.30.0', 'v0.23.4', 'v0.24.0'],
    },
    // 2026-06: total=12, stable=11, prerelease=1
    {
      prereleases: 1,
      tags: [
        'v0.30.2',
        'v0.30.3',
        'v0.30.4',
        'v0.30.5',
        'v0.30.6',
        'v0.30.7',
        'v0.30.8',
        'v0.30.9',
        'v0.30.10',
        'v0.30.11',
        'v0.30.12-rc0',
        'v0.31.1',
      ],
    },
    // 2026-07: total=7, stable=6, prerelease=1
    {
      prereleases: 1,
      tags: ['v0.31.2', 'v0.32.0', 'v0.32.1', 'v0.32.2', 'v0.32.3', 'v0.32.4', 'v0.32.5'],
    },
    // 2026-08: total=13, stable=12, prerelease=1
    {
      prereleases: 1,
      tags: [
        'v0.32.6',
        'v0.32.7',
        'v0.32.8',
        'v0.32.9',
        'v0.32.10',
        'v0.32.11',
        'v0.32.12',
        'v0.32.13',
        'v0.32.14',
        'v0.32.15',
        'v0.33.0',
        'v0.33.1',
        'v0.33.2',
      ],
    },
    // 2026-09: total=9, stable=9, prerelease=0
    {
      prereleases: 0,
      tags: [
        'v0.33.3',
        'v0.34.0',
        'v0.34.1',
        'v0.34.2',
        'v0.34.3',
        'v0.34.4',
        'v0.40.0',
        'v0.35.0',
        'v0.35.1',
      ],
    },
    // 2026-10: total=13, stable=13, prerelease=0
    {
      prereleases: 0,
      tags: [
        'v0.40.1',
        'v0.40.2',
        'v0.40.3',
        'v0.40.4',
        'v0.40.5',
        'v0.40.6',
        'v0.40.7',
        'v0.40.8',
        'v0.40.9',
        'v0.40.10',
        'v0.40.11',
        'v0.40.12',
        'v0.40.13',
      ],
    },
    // 2026-11: total=7, stable=7, prerelease=0
    {
      prereleases: 0,
      tags: ['v0.40.14', 'v0.40.15', 'v0.40.16', 'v0.40.17', 'v0.40.18', 'v0.40.19', 'v0.40.20'],
    },
  ],
  vLLM: [
    // 2026-01: total=3, stable=3, prerelease=0
    { prereleases: 0, tags: ['v0.14.0', 'v0.14.1', 'v0.15.0'] },
    // 2026-02: total=2, stable=2, prerelease=0
    { prereleases: 0, tags: ['v0.15.1', 'v0.16.0'] },
    // 2026-03: total=4, stable=4, prerelease=0
    { prereleases: 0, tags: ['v0.17.0', 'v0.17.1', 'v0.18.0', 'v0.18.1'] },
    // 2026-04: total=3, stable=3, prerelease=0
    { prereleases: 0, tags: ['v0.19.0', 'v0.19.1', 'v0.20.0'] },
    // 2026-05: total=4, stable=4, prerelease=0
    { prereleases: 0, tags: ['v0.20.1', 'v0.20.2', 'v0.21.0', 'v0.22.0'] },
    // 2026-06: total=3, stable=3, prerelease=0
    { prereleases: 0, tags: ['v0.22.1', 'v0.23.0', 'v0.24.0'] },
    // 2026-07: total=3, stable=3, prerelease=0
    { prereleases: 0, tags: ['v0.25.0', 'v0.25.1', 'v0.26.0'] },
    // 2026-08: total=3, stable=3, prerelease=0
    { prereleases: 0, tags: ['v0.27.0', 'v0.27.1', 'v0.28.0'] },
    // 2026-09: total=2, stable=2, prerelease=0
    { prereleases: 0, tags: ['v0.29.0', 'v0.30.0'] },
    // 2026-10: total=2, stable=2, prerelease=0
    { prereleases: 0, tags: ['v0.31.0', 'v0.32.0'] },
    // 2026-11: total=2, stable=2, prerelease=0
    { prereleases: 0, tags: ['v0.33.0rc3', 'v0.34.0'] },
  ],
  SGLang: [
    // 2026-01: total=3, stable=3, prerelease=0
    { prereleases: 0, tags: ['v0.5.7', 'gateway-v0.3.1', 'v0.5.8'] },
    // 2026-02: total=1, stable=1, prerelease=0
    { prereleases: 0, tags: ['v0.5.9'] },
    // 2026-03: total=1, stable=0, prerelease=1
    { prereleases: 1, tags: ['v0.5.10rc0'] },
    // 2026-04: total=2, stable=2, prerelease=0
    { prereleases: 0, tags: ['v0.5.10', 'v0.5.10.post1'] },
    // 2026-05: total=3, stable=3, prerelease=0
    { prereleases: 0, tags: ['v0.5.11', 'v0.5.12', 'v0.5.12.post1'] },
    // 2026-06: total=2, stable=2, prerelease=0
    { prereleases: 0, tags: ['v0.5.13', 'v0.5.14'] },
    // 2026-07: total=3, stable=3, prerelease=0
    { prereleases: 0, tags: ['v0.5.15', 'v0.5.15.post1', 'v0.5.16'] },
    // 2026-08: total=2, stable=2, prerelease=0
    { prereleases: 0, tags: ['v0.5.17', 'v0.5.18'] },
    // 2026-09: total=2, stable=2, prerelease=0
    { prereleases: 0, tags: ['v0.5.19', 'v0.5.20'] },
    // 2026-10: total=2, stable=2, prerelease=0
    { prereleases: 0, tags: ['v0.5.21', 'v0.5.22'] },
    // 2026-11: total=1, stable=1, prerelease=0
    { prereleases: 0, tags: ['v0.5.23'] },
  ],
  'TensorRT-LLM': [
    // 2026-01: total=8, stable=0, prerelease=8
    {
      prereleases: 8,
      tags: [
        'v1.2.0rc6.post1',
        'v1.2.0rc7',
        'v1.2.0rc2.post1',
        'v1.2.0rc4',
        'v1.2.0rc8',
        'v1.3.0rc0',
        'v1.2.0rc6.post2',
        'v1.3.0rc1',
      ],
    },
    // 2026-02: total=6, stable=0, prerelease=6
    {
      prereleases: 6,
      tags: [
        'v1.3.0rc2',
        'v1.2.0rc2.post2',
        'v1.2.0rc6.post3',
        'v1.3.0rc3',
        'v1.3.0rc4',
        'v1.3.0rc5',
      ],
    },
    // 2026-03: total=7, stable=1, prerelease=6
    {
      prereleases: 6,
      tags: [
        'v1.3.0rc6',
        'v1.3.0rc5.post1',
        'v1.3.0rc7',
        'v1.2.0',
        'v1.3.0rc8',
        'v1.3.0rc9',
        'v1.3.0rc10',
      ],
    },
    // 2026-04: total=4, stable=1, prerelease=3
    { prereleases: 3, tags: ['v1.3.0rc11', 'v1.3.0rc12', 'v1.2.1', 'v1.3.0rc13'] },
    // 2026-05: total=3, stable=0, prerelease=3
    { prereleases: 3, tags: ['v1.3.0rc14', 'v1.3.0rc15', 'v1.3.0rc16'] },
    // 2026-06: total=4, stable=0, prerelease=4
    { prereleases: 4, tags: ['v1.3.0rc17', 'v1.3.0rc18', 'v1.3.0rc19', 'v1.3.0rc20'] },
    // 2026-07: total=3, stable=0, prerelease=3
    { prereleases: 3, tags: ['v1.3.0rc21', 'v1.3.0rc22', 'v1.3.0rc23'] },
    // 2026-08: total=2, stable=0, prerelease=2
    { prereleases: 2, tags: ['v1.3.0rc24', 'v1.3.0rc25'] },
    // 2026-09: total=4, stable=0, prerelease=4
    { prereleases: 4, tags: ['v1.3.0rc26', 'v1.3.0rc27', 'v1.3.0rc28', 'v1.3.0rc29'] },
    // 2026-10: total=3, stable=0, prerelease=3
    { prereleases: 3, tags: ['v1.4.0rc0', 'v1.4.0rc1', 'v1.4.0rc2'] },
    // 2026-11: total=3, stable=1, prerelease=2
    { prereleases: 2, tags: ['v1.4.0rc3', 'v1.4.0rc4', 'v1.3.0'] },
  ],
};

export const monthlyReleases: MonthlyReleaseRecord[] = months.flatMap((month, monthIndex) =>
  engines.map((engine) => {
    const entry = releaseAuditMatrix[engine][monthIndex];
    const releases = entry.tags.length;
    return {
      monthIndex,
      month,
      engine,
      releases,
      stableReleases: releases - entry.prereleases,
      prereleases: entry.prereleases,
      tags: entry.tags,
    };
  }),
);

export function forkRate(profile: EngineProfile): number {
  return (profile.forks / profile.stars) * 100;
}

export function issueDensityPer100Stars(profile: EngineProfile): number {
  return (profile.openIssues / profile.stars) * 100;
}
