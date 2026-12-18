import type { GalleryMetadata } from '../../types';

export { CampusJobs as default } from '../../InteractiveWorks';

export const metadata = {
  title: '校招岗位技能需求画像：公开招聘接口快照里的高频能力',
  description:
    '基于国聘、腾讯、网易、字节跳动四个公开招聘接口的校招/实习岗位快照，观察高频技能、招聘类型构成、渠道差异，以及“任职要求”与“岗位职责”中技能出现的差别。数据为 2026-12-17 聚合快照，技能为关键词规则匹配，不代表全市场。',
  locale: 'zh',
  author: { name: 'HY-Kai741', url: 'https://github.com/HY-Kai741' },
  tags: ['校招', '岗位数据', '技能需求', '招聘', '驾驶舱'],
  sources: [
    {
      label:
        'cn-campus-jobs-open-data：国聘、腾讯校园招聘、网易校园招聘、字节跳动校园招聘公开接口聚合统计（2026-12-17 快照）',
      url: 'https://github.com/HY-Kai741/cn-campus-jobs-open-data',
      license: '代码 MIT；来源平台未明确授予再分发许可，仅使用聚合统计',
    },
    {
      label: '仓内复算脚本 prepare_data.py 与聚合数据 data.json（同目录附口径说明）',
      url: 'https://github.com/antvis/GPT-Vis/blob/ai/site/content/gallery/cases/campus-job-skill-demand/prepare_data.py',
    },
  ],
} satisfies GalleryMetadata;
