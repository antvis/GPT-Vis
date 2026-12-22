'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import type { ThemeSpec } from '../../../../../src';
import { LiveChart } from '../../../../app/components/LiveChart';
import styles from './almanac.module.css';
import {
  cities,
  clock,
  comparison,
  date,
  minutes,
  readings,
  samples,
  seconds,
  solstice,
  trend,
  type City,
} from './calendar';
import { Daily, MinuteCalendar } from './Daybook';

const theme: ThemeSpec = {
  id: 'winter-almanac',
  label: '白昼向晚',
  baseTheme: 'default',
  tokens: {
    colorBackground: '#fcf8ed',
    colorSurface: '#fcf8ed',
    colorText: '#113848',
    colorTextSecondary: '#425962',
    colorStroke: '#b6beb6',
    colorDefault: '#126279',
    category10: ['#126279', '#bd4c1c'],
    fontFamily: '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
    fontSize: 13,
  },
  style: {
    axis: {
      labelFontFamily: 'Arial, "Microsoft YaHei", sans-serif',
      labelFontSize: 13,
      labelFillOpacity: 1,
    },
    legend: {
      itemMarkerSize: 14,
      itemMarkerLineWidth: 5,
      itemLabelFontSize: 14,
      itemLabelFillOpacity: 1,
    },
    mark: { line: { lineWidth: 3 }, interval: { radius: 0 } },
  },
};

function Cover({ city }: { city: City }) {
  const end = city.days[city.last];
  return (
    <header className={styles.cover}>
      <div className={styles.landscape} aria-hidden="true">
        <div className={styles.sun}>
          {city.span}
          <small>天</small>
        </div>
      </div>
      <div className={styles.copy} aria-live="polite" aria-atomic="true">
        <div className={styles.edition}>
          <span>
            {city.name} · {city.lat.toFixed(2)}°N
          </span>
          <span>
            {date(city.first, true)} — {date(city.last, true)}
          </span>
        </div>
        <h2>
          白昼向晚<span>冬至</span>
        </h2>
        <p className={styles.lead}>
          连续 <strong>{city.span}</strong> 天，日出和日落一起变晚。
        </p>
        <p className={styles.finding}>
          白昼中点后移 {minutes(end.midpoint)} 分钟，
          <span>首尾两天的昼长只差约 {seconds(end.change)} 秒。</span>
        </p>
        <p className={styles.caveat}>
          按未取整时刻推算。<a href="#sample-test">换个样点，可能差一天 ↘</a>
        </p>
      </div>
      <div className={styles.credit}>Astronomy Engine 2.1.19 推算　/　cai-56</div>
    </header>
  );
}

function Observatory({
  city,
  day,
  setDay,
}: {
  city: City;
  day: number;
  setDay: (day: number) => void;
}) {
  const [fixed, setFixed] = useState(false);
  const series = useMemo(() => trend(city, day, fixed), [city, day, fixed]);
  const winter = city.days[solstice];
  const values = useMemo(() => readings(city, fixed), [city, fixed]);
  const book = { ...values, city, fixed, day, onChange: setDay };
  return (
    <section className={styles.study} aria-labelledby="drift-title">
      <div className={styles.heading}>
        <h3 id="drift-title">{fixed ? '拨回中点，白昼怎么变？' : '日落晚了，白天为何更短？'}</h3>
        <div className={styles.switch} role="group" aria-label="读图方式">
          <button type="button" aria-pressed={!fixed} onClick={() => setFixed(false)}>
            北京时间
          </button>
          <button type="button" aria-pressed={fixed} onClick={() => setFixed(true)}>
            固定白昼中点
          </button>
        </div>
      </div>
      <p className={styles.legend}>
        {city.name} · 相对 {date(city.first)} 的变化（分钟）{' '}
        <span>
          {fixed ? '沿用北京时间的起止日，图和日历显示假设时刻。' : '正数表示变晚，负数表示提早。'}
        </span>
      </p>
      <div className={styles.grid}>
        <div className={styles.plot}>
          <LiveChart
            input={series}
            height={304}
            theme={theme}
            translateInput={false}
            label={
              city.name +
              (fixed ? '固定白昼中点后' : '按北京时间') +
              '日出与日落相对首日的变化，单位分钟。可用日历逐日读取。'
            }
          />
          {/* A fixed key occupies the chart's legend row. Hiding either series
              would invalidate the interval shading and its two readings. */}
          <div className={styles.key}>
            <span>日出</span>
            <span>日落</span>
            <span>与起点的昼长差</span>
          </div>
        </div>
        <Daily book={book} />
      </div>
      <MinuteCalendar book={book} />
      <div className={styles.lesson}>
        <h4>{fixed ? '把钟拨回来' : '清晨少得更多'}</h4>
        {fixed ? (
          <p>
            把每天的白昼中点拨回首日，冬至的日出与日落各向中间靠近约{' '}
            {minutes(winter.dawn - winter.midpoint)} 分钟。每天的昼长都没变，两条线却成了一对镜像。
          </p>
        ) : (
          <p>
            从 {date(city.first)} 到冬至，{city.name}傍晚多了 {minutes(winter.dusk)}{' '}
            分钟白昼，清晨却少了 {minutes(winter.dawn)}{' '}
            分钟。试试「固定白昼中点」，看看哪部分变化会消失。
          </p>
        )}
      </div>
    </section>
  );
}

const [wuhan, chengdu] = cities.filter((c) => c.lat === 30.6);
const wuhanCount = readings(wuhan, false).visible.length;
const chengduCount = readings(chengdu, false).visible.length;

const narrow = '(max-width: 410px)';
function onWidthChange(notify: () => void) {
  const query = window.matchMedia(narrow);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}

function Latitude({ city }: { city: City }) {
  const compact = useSyncExternalStore(
    onWidthChange,
    () => window.matchMedia(narrow).matches,
    () => false,
  );
  const [sameDates, setSameDates] = useState(false);
  const bars = useMemo(() => comparison(city, sameDates, compact), [city, sameDates, compact]);
  const unit = sameDates ? '分钟' : '天';
  const label = sameDates ? '11/24 到冬至的昼长缩短量' : '最早日落到最晚日出的间隔';
  const north = cities[0];
  const south = cities[cities.length - 1];
  const gap = chengdu.days[solstice].sunset - wuhan.days[solstice].sunset;
  return (
    <section className={styles.study} aria-labelledby="latitude-title">
      <div className={styles.heading}>
        <h3 id="latitude-title">越往南，为什么持续得越久？</h3>
        <div className={styles.switch} role="group" aria-label="七城比较">
          <button type="button" aria-pressed={!sameDates} onClick={() => setSameDates(false)}>
            各城间隔
          </button>
          <button type="button" aria-pressed={sameDates} onClick={() => setSameDates(true)}>
            同看四周
          </button>
        </div>
      </div>
      <p className={styles.legend}>
        {label}（{unit}）{' '}
        <span>
          自北向南 · 橙色为{city.name} {city.lat.toFixed(2)}°N
        </span>
      </p>
      <div className={styles.grid}>
        <div className={styles.plot}>
          <LiveChart
            input={bars}
            height={280}
            theme={theme}
            translateInput={false}
            label={
              label +
              '，' +
              bars.data.map((row) => row.category + ' ' + row.value + unit).join('，')
            }
          />
        </div>
        <div className={styles.note} aria-live="polite">
          {sameDates ? (
            <>
              <h4>中点都后移约 12 分钟</h4>
              <p>
                从 11 月 24 日到冬至，漠河的日落提前了 {minutes(-north.fourWeeks.sunset)}{' '}
                分钟，三亚却推迟了 {minutes(south.fourWeeks.sunset)} 分钟。差别在于昼长缩短了多少。
              </p>
              <p>
                日落时刻等于白昼中点加上半个昼长。{city.name}的中点后移{' '}
                {minutes(city.fourWeeks.shift)} 分钟，半个昼长缩短了{' '}
                {minutes(city.fourWeeks.loss / 2)} 分钟，日落
                {city.fourWeeks.sunset > 0 ? '推迟' : '提前'}了{' '}
                {Math.abs(minutes(city.fourWeeks.sunset)).toFixed(1)} 分钟。
              </p>
            </>
          ) : (
            <>
              <h4>
                漠河 {north.span} 天，三亚 {south.span} 天
              </h4>
              <p>
                这段时间，太阳每天都稍晚一点经过当地子午线。白昼中点也随之后移，带着日出和日落一起往后走。
              </p>
              <p>
                昼长的改变又会把两头往相反的方向拉。越往南，昼长变化越小，中点后移就能更久地占上风。切换到「同看四周」验证一下。
              </p>
            </>
          )}
        </div>
      </div>
      <div className={styles.lesson}>
        <h4>换个经度呢？</h4>
        <p>
          成都和武汉的样点都在北纬 30.6°。冬至这天，偏西的成都比武汉晚约 {Math.round(gap / 60000)}{' '}
          分钟日落。按北京时间，两地都从 {date(wuhan.first)} 到 {date(wuhan.last)}，共 {wuhan.span}{' '}
          天。若只看取整到分的时刻表，武汉能看出两者同时推迟 {wuhanCount} 次，成都只看得出{' '}
          {chengduCount} 次。
        </p>
      </div>
    </section>
  );
}

function Sensitivity() {
  const [alternative, setAlternative] = useState(false);
  const pair = samples[Number(alternative)];
  const original = pair[0];
  const a = solstice - 28;
  const results = pair.map((c) => {
    const gap = c.days[a + 1].sunset - c.days[a].sunset;
    return [
      (gap > 0 ? '晚 ' : '早 ') + (Math.abs(gap) / 1000).toFixed(3) + ' 秒',
      date(c.first),
      c.span + ' 天',
      (Math.abs(c.days[c.last].change) / 1000).toFixed(1) + ' 秒',
      '晚 ' + (c.fourWeeks.sunset / 60000).toFixed(2) + ' 分',
    ];
  });
  return (
    <aside className={styles.test} id="sample-test" tabIndex={-1} aria-labelledby="sample-title">
      <div>
        <span className={styles.location}>三亚　/　东经 {original.lon}°</span>
        <h3 id="sample-title">向北挪 0.04°，还会是 {original.span} 天吗？</h3>
        <div className={styles.switch} role="group" aria-label="三亚两样点的推算方法">
          <button type="button" aria-pressed={!alternative} onClick={() => setAlternative(false)}>
            Astronomy Engine
          </button>
          <button type="button" aria-pressed={alternative} onClick={() => setAlternative(true)}>
            Meeus 近似法
          </button>
        </div>
        <p aria-live="polite">
          {alternative
            ? '换一种算法，11 月 25 日的日落在两地都稍晚。北移后，最早日落仍在 11 月 24 日。主图算出的 55 天，在这里变为 56 天。'
            : '按主图算法，北移让 11 月 24 日和 25 日的日落先后对调了。最早日落推迟一天，最晚日出仍在 1 月 19 日，间隔缩到 55 天。'}
        </p>
        <p>
          两个位置，两种算法，算出的间隔都在八周左右。再把日期固定在 11 月 24
          日和冬至，四次推算的日落推迟量都约七分半，彼此相差不到两秒。
        </p>
      </div>
      <table>
        <caption className={styles.sr}>
          三亚样点与北移样点的北京时间推算对照，{alternative ? 'Meeus 近似法' : 'Astronomy Engine'}
        </caption>
        <thead>
          <tr>
            <th scope="col">同一经度</th>
            {pair.map((c) => (
              <th key={c.lat} scope="col">
                {c.lat.toFixed(2)}°N
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {['11/25 日落', '最早日落', '同时推迟', '首尾昼长差', '四周日落变化'].map((label, i) => (
            <tr key={label}>
              <th scope="row">
                {label}
                {i === 0 && <span>比前一天</span>}
              </th>
              <td>{results[0][i]}</td>
              <td>{results[1][i]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </aside>
  );
}

function Notes() {
  return (
    <footer className={styles.notes}>
      <details>
        <summary>查七地的起止日期和昼长差</summary>
        <table>
          <caption>北京时间 · 2026 年 11 月至 2027 年 2 月</caption>
          <thead>
            <tr>
              <th scope="col">样点</th>
              <th scope="col">最早日落</th>
              <th scope="col">最晚日出</th>
              <th scope="col">间隔</th>
              <th scope="col">昼长差</th>
            </tr>
          </thead>
          <tbody>
            {cities.map(({ name, lat, lon, first, last, span, days }) => (
              <tr key={name}>
                <th scope="row">
                  {name}
                  <small>
                    {lat.toFixed(2)}°N
                    <br />
                    {lon}°E
                  </small>
                </th>
                <td>
                  {date(first)}
                  <small>{clock(days[first].sunset)}</small>
                </td>
                <td>
                  {date(last)}
                  <small>{clock(days[last].sunrise)}</small>
                </td>
                <td>{span} 天</td>
                <td>
                  {days[last].change > 0 ? '+' : '−'}
                  {seconds(days[last].change)} 秒
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          表中列的是七个原样点，昼长差为末日减首日，取整到秒。七个原样点的差值都不到 1
          分钟，白昼最短的一天都落在 12 月 22 日。
        </p>
      </details>
      <details>
        <summary>日历怎么算？为什么钟表跟太阳走得不一样？</summary>
        <p>
          选取七个城市的近似坐标，用 Astronomy Engine 2.1.19 逐日计算 2026/11/01 至 2027/02/15 共
          107
          天的日出和日落，统一用北京时间（UTC+8）。模型取海拔零米、无遮挡的水平地平线和标准折射，以太阳上缘为准。山地、建筑和大气会改变实际可见时刻。
        </p>
        <p>
          用未取整的时刻找出这段时间内最早的日落与最晚的日出，再逐日核实这期间两者都比前一天晚。天数是日期差，起点只作基准。模型结果保存到毫秒，用来区分很接近的时刻。实际观测难以分辨这么小的时间差。
        </p>
        <p>
          昼长等于日落减日出，白昼中点取两者平均，与太阳过中天的时刻很接近。地轴倾斜，加上地球沿椭圆轨道运动，太阳两次过中天的间隔并不总是
          24 小时。这让日晷和匀速的钟表之间出现随日期变化的「均时差」。
        </p>
        <p>
          三亚对照中，两个样点只差纬度。在这两处另用 Meeus 公式交叉检查，以太阳中心的天顶距达到
          90.833° 为条件，迭代求出日出和日落时刻。两种算法的差距无法代表观测误差。
        </p>
        <p>
          折线图把分钟数取到小数点后一位，接近零的变化可能显示为零。填色表示昼长相对起点改变了多少。要核对细小变化，看日历的「比起点」和「比昨天」，两列都用未取整的时刻相减，再独立舍入。
        </p>
        <p>
          日历的时分和小格先把每天的日出、日落分别四舍五入到分，再和昨天比较。同一列的两格都实心，才算时刻表能看出的同时推迟。固定中点只改变首图与日历，七地对照始终使用北京时间。
        </p>
      </details>
    </footer>
  );
}

export default function Almanac() {
  const [selected, setSelected] = useState(cities.length - 1);
  const city = cities[selected];
  const [day, setDay] = useState(solstice);
  return (
    <article className={styles.book} lang="zh-CN">
      <Cover city={city} />
      <div className={styles.cities} role="group" aria-label="按纬度切换城市">
        {cities.map((c, index) => (
          <button
            type="button"
            key={c.name}
            aria-pressed={index === selected}
            onClick={() => {
              setSelected(index);
              setDay(solstice);
            }}
          >
            {c.name}
          </button>
        ))}
      </div>
      <Observatory city={city} day={day} setDay={setDay} />
      <Latitude city={city} />
      <Sensitivity />
      <Notes />
    </article>
  );
}
