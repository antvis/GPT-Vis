import type { GalleryMetadata } from '../../types';

export { default } from './KaoyanLedger';

export const metadata = {
  title: '考研报名十三年：474 万之后，三年少了 131 万',
  description:
    '一件用教育部公开数据讲清考研报名拐点的数据手账：报名人数覆盖 2015—2027 共 13 年，八年涨到 474 万、三年跌去 131 万，2027 年回到 347 万；硕士招生已公布 2015—2025 共 11 年，每个名额对应的报名人数从 4.14 拉回 3.14。点击柱条、折线点或吸顶年份游标即可切年，还能拖动两个滑杆做 2028 情景演算（不是预测）。',
  author: { name: 'QingShuqs', url: 'https://github.com/QingShuqs' },
  tags: ['教育', '考研', '时间序列', '数据报告', '手账'],
  sources: [
    {
      label: '教育部：2027 年全国硕士研究生招生考试报名人数为 347 万（2026-11-13）',
      url: 'http://www.moe.gov.cn/jyb_xwfb/gzdt_gzdt/moe_1485/202611/t20261113_1458104.html',
    },
    {
      label: '人民日报客户端：2027 考研报名 347 万，附教育部微言教育历年报名人数（2017—2027）',
      url: 'https://www.peopleapp.com/rmharticle/30053555038',
    },
    {
      label: '中国研究生招生信息网：2015—2019 年全国考研报名人数（2018-12-21）',
      url: 'https://yz.chsi.com.cn/kyzx/kydt/201812/20181221/1749227760.html',
    },
    {
      label: '中国研究生招生信息网：2026 年考研报名人数 343 万（2025-12-20）',
      url: 'https://yz.chsi.com.cn/kyzx/kydt/202512/20251220/2293443380.html',
    },
    {
      label: '教育部：2025 年全国教育事业发展统计公报（招收硕士生 123.68 万人）',
      url: 'http://www.moe.gov.cn/jyb_sjzl/sjzl_fztjgb/202607/t20260706_1442870.html',
    },
    {
      label: '教育部：2024 年全国教育事业发展统计公报（招收硕士生 118.57 万人）',
      url: 'https://hudong.moe.gov.cn/jyb_sjzl/sjzl_fztjgb/202506/t20250611_1193760.html',
    },
    {
      label: '教育部：2022 年全国教育事业发展统计公报（招收硕士生 110.35 万人）',
      url: 'https://hudong.moe.gov.cn/jyb_sjzl/sjzl_fztjgb/202307/t20230705_1067278.html',
    },
    {
      label: '教育部：《教育统计数据》各级各类学历教育学生情况（2019 年硕士招生 811,334 人）',
      url: 'http://www.moe.gov.cn/jyb_sjzl/moe_560/jytjsj_2019/qg/202006/t20200611_464803.html',
    },
  ],
} satisfies GalleryMetadata;
