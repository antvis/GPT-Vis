export interface EngineProfile {
  name: string;
  repo: string;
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
}

export const SNAPSHOT_DATE = '2026-12-16';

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
    positioning: '生产级高吞吐服务引擎',
    language: 'Python',
    license: 'Apache-2.0',
    stars: 98957,
    forks: 26329,
    openIssues: 12805,
  },
  {
    name: 'SGLang',
    repo: 'sgl-project/sglang',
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
    positioning: 'NVIDIA GPU 深度编译 SDK',
    language: 'Python/C++',
    license: 'Apache-2.0',
    stars: 15280,
    forks: 3039,
    openIssues: 2223,
  },
];

export const engines = engineProfiles.map((e) => e.name);

const releaseMatrix: Record<string, readonly number[]> = {
  Ollama: [7, 13, 10, 14, 7, 12, 7, 13, 9, 13, 7],
  vLLM: [3, 2, 4, 3, 4, 3, 3, 3, 2, 2, 2],
  SGLang: [3, 1, 1, 2, 3, 2, 3, 2, 2, 2, 1],
  'TensorRT-LLM': [8, 6, 7, 4, 3, 4, 3, 2, 4, 3, 3],
};

export const monthlyReleases: MonthlyReleaseRecord[] = months.flatMap((month, monthIndex) =>
  engines.map((engine) => ({
    monthIndex,
    month,
    engine,
    releases: releaseMatrix[engine][monthIndex],
  })),
);

export function forkRate(profile: EngineProfile): number {
  return (profile.forks / profile.stars) * 100;
}

export function issueDensityPer100Stars(profile: EngineProfile): number {
  return (profile.openIssues / profile.stars) * 100;
}
