# 白昼向晚

打开 `/zh/gallery/winter-daylight`。首图以当地最早日落那天为零，日出与日落各自减去首日的时刻。两线的垂直距离等于昼长相对首日变化的绝对值。日历上的中点是日出和日落的算术平均，接近太阳过中天的时刻。

“固定白昼中点”将两条线各减去当天中点相对首日的偏移。每日昼长不变。七地对照中的“同看四周”在所有地点比较相同的 11 月 24 日与 12 月 22 日，避免用不同起止日比较昼长变化。武汉和成都选用同一纬度，便于对照经度差异。

## 数据和许可

- `winter.json` 是本作品生成的北京时间日历。选取七个城市附近的近似经纬度，均为北纬、东经，见 `generate.mjs`。这是理想地平线下的推算，未使用观测数据。海拔与眼高均设为零，太阳上缘经过地平线，采用标准大气折射。
- 按 2026-11-01 至 2027-02-15 的自然日排列，含首尾两日。每地 107 组。每个 `rise` 和 `set` 元素为距当地北京时间零点的毫秒数。`solstice` 是冬至日从 0 起算的索引。保存原始精度用来比较非常接近的数值，不代表实测精度。日期间隔取最晚日出日减最早日落日。相邻日可能只差不到一秒，坐标、地形和天气都可能影响结果。
- 离线计算使用 Don Cross 的 [Astronomy Engine](https://github.com/cosinekitty/astronomy) 2.1.19（[MIT](https://github.com/cosinekitty/astronomy/blob/master/LICENSE)）中的 `SearchRiseSet` 和 `Seasons`。站点不引入该依赖。原理参见美国海军天文台的[至日前后日出日落](https://aa.usno.navy.mil/faq/rs_solstices)与[定义](https://aa.usno.navy.mil/faq/RST_defs)。
- 海面、山影与日轮为本作品的原创 SVG 示意图，不表示真实地形或太阳轨迹。插图、生成数据及作品代码随仓库采用 MIT 许可。仅用系统字体。

## 离线复核

在空的临时目录复制 `generate.mjs` 和 `winter.json`，用 Node.js 22 执行以下命令。安装完成后计算无需联网。校验会深度比较整份数据，并逐日确认同向推迟区间、最短白昼及首尾昼长差。

```sh
npm install --ignore-scripts --no-save astronomy-engine@2.1.19
node generate.mjs --check
```

要重新生成，去掉 `--check`。脚本写入自身所在目录。JSON 排版交给仓库 Prettier，校验忽略空白。
