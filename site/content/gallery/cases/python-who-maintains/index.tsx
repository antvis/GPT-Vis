import type { GalleryMetadata } from '../../types';

export { PythonMaintainers as default } from '../../InteractiveWorks';

export const metadata = {
  title: '热门 Python 库，是几个人在扛？',
  description:
    '用 GitHub 公开 API 的 24 个常见 Python 库贡献者快照，看默认分支提交量有多集中在前 1 名与前 10 名贡献者手里，以及社区规模与集中度的关系。贡献数为默认分支提交数，占比剔除机器人与匿名邮箱条目；贡献者数为分页统计、含匿名提交者。数据为 2026-12-25 单日快照。',
  locale: 'zh',
  author: { name: 'iheiyei', url: 'https://github.com/iheiyei' },
  tags: ['Python', '开源治理', '贡献者', 'GitHub', '名册'],
  sources: [
    {
      label:
        'GitHub REST API · Contributors 分页接口（含匿名提交者）与仓库元信息，24 个 Python 项目，2026-12-25 快照',
      url: 'https://docs.github.com/en/rest/repos/repos#list-repository-contributors',
      license: 'GitHub API 公开数据，按 GitHub 服务条款使用；本作品仅做聚合统计展示',
    },
    {
      label: '快照抓取脚本 scripts/fetch_data.mjs 与原始数据 data.json（同目录）',
      url: 'https://github.com/antvis/GPT-Vis/blob/ai/site/content/gallery/cases/python-who-maintains/scripts/fetch_data.mjs',
    },
  ],
} satisfies GalleryMetadata;
