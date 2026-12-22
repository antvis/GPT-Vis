import type { GalleryMetadata } from '../../types';

export { ServingEngines as default } from '../../InteractiveWorks';

export const metadata = {
  title: '开源大模型推理引擎演进驾驶舱：体量、发版与开放 Issue/PR 存量',
  description:
    '基于 2026 年 1—11 月 GitHub Releases（按 published_at UTC 归月，含预发布/RC）与 2026-12-16 仓库快照，对比 Ollama、vLLM、SGLang 与 TensorRT-LLM 的月度发版节奏、Stars 规模与每百 Star 开放 Issue/PR 数。',
  author: { name: 'Yaodong Shen', url: 'https://github.com/yaodong-shen' },
  tags: ['大模型', '开源生态', '推理引擎', '驾驶舱'],
  sources: [
    {
      label: 'ollama/ollama · GitHub Releases 与仓库元数据（2026-12-16 快照）',
      url: 'https://github.com/ollama/ollama/releases',
      license: 'MIT',
    },
    {
      label: 'vllm-project/vllm · GitHub Releases 与仓库元数据（2026-12-16 快照）',
      url: 'https://github.com/vllm-project/vllm/releases',
      license: 'Apache-2.0',
    },
    {
      label: 'sgl-project/sglang · GitHub Releases 与仓库元数据（2026-12-16 快照）',
      url: 'https://github.com/sgl-project/sglang/releases',
      license: 'Apache-2.0',
    },
    {
      label: 'NVIDIA/TensorRT-LLM · GitHub Releases 与仓库元数据（2026-12-16 快照）',
      url: 'https://github.com/NVIDIA/TensorRT-LLM/releases',
      license: 'Apache-2.0',
    },
  ],
} satisfies GalleryMetadata;
