import type { GalleryMetadata } from '../../types';

export { default } from './Dashboard';

export const metadata = {
  title: '开源大模型推理引擎演进驾驶舱：体量、发版与协作密度',
  description:
    '基于 2026 年 1—11 月 GitHub 公开快照，对比 Ollama、vLLM、SGLang 与 TensorRT-LLM 的月度发版节奏、社区关注度与工程协作密度分化。',
  author: { name: 'Yaodong Shen', url: 'https://github.com/yaodong-shen' },
  tags: ['大模型', '开源生态', '推理引擎', '驾驶舱'],
  sources: [
    {
      label: 'GitHub REST API 公开仓库与 Releases 快照（2026-12-16 采集：ollama/ollama、vllm-project/vllm、sgl-project/sglang、NVIDIA/TensorRT-LLM）',
      url: 'https://api.github.com',
    },
  ],
} satisfies GalleryMetadata;
