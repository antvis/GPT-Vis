import type { GalleryMetadata } from '../../types';
import BusWait from './BusWait';

export const metadata = {
  title: '同样 20 分钟发两班车，怎样安排才能让乘客等得最短？',
  description:
    '首班车 08:00 发车，08:20 开始下一轮。拖动时间轴调整第二班车的发车时间，比较随机到站的乘客平均要等多久。',
  author: { name: 'XuJunhao' },
  tags: ['城市出行', '公交', '等待时间悖论', '交互实验'],
  sources: [
    { label: '自制模拟数据，按两段交替的发车间隔和均匀随机到站时间计算' },
    {
      label: 'Gabarito 字体',
      url: 'https://github.com/naipefoundry/gabarito',
      license: 'SIL OFL 1.1',
    },
  ],
} satisfies GalleryMetadata;

export default BusWait;
