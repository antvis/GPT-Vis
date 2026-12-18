'use client';

import { useMemo, useState } from 'react';
import type { ThemeSpec } from '../../../../../src';
import { LiveChart } from '../../../../app/components/LiveChart';
import styles from './almanac.module.css';
import {
  cities,
  clock,
  comparison,
  date,
  minutes,
  seconds,
  solstice,
  trend,
  type City,
} from './calendar';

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
            {city.name} · {city.lat}°N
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
      </div>
      <div className={styles.credit}>Astronomy Engine 2.1.19 推算　/　cai-56</div>
    </header>
  );
}

function delta(ms: number) {
  const m = minutes(ms);
  if (m === 0) return ms === 0 ? '不变' : '差不到 0.1 分';
  return (m > 0 ? '晚 ' : '早 ') + Math.abs(m).toFixed(1) + ' 分';
}

function Daily({
  city,
  fixed,
  day,
  onChange,
}: {
  city: City;
  fixed: boolean;
  day: number;
  onChange: (i: number) => void;
}) {
  const { first, last, days } = city;
  const { sunrise, sunset, dawn, dusk, change, midpoint } = days[day];
  const shift = fixed ? midpoint : 0;
  const loss = Math.abs(minutes(change));
  const duration =
    change === 0
      ? '不变'
      : (change > 0 ? '长 ' : '短 ') +
        (loss < 1 ? seconds(change) + ' 秒' : loss.toFixed(1) + ' 分');
  const milestone =
    day === solstice ? '冬至' : day === first ? '最早日落' : day === last ? '最晚日出' : city.name;
  return (
    <div className={styles.daily}>
      <div aria-live="polite" aria-atomic="true">
        <h4>
          <time dateTime={date(day, true).replaceAll('/', '-')}>{date(day)}</time>
          <span>{milestone}</span>
        </h4>
        <dl>
          <div>
            <dt>日出</dt>
            <dd>{clock(sunrise - shift)}</dd>
            <dd>{delta(dawn - shift)}</dd>
          </div>
          <div>
            <dt>日落</dt>
            <dd>{clock(sunset - shift)}</dd>
            <dd>{delta(dusk - shift)}</dd>
          </div>
          <div>
            <dt>中点</dt>
            <dd>{clock((sunset + sunrise) / 2 - shift)}</dd>
            <dd>{delta(midpoint - shift)}</dd>
          </div>
          <div>
            <dt>昼长</dt>
            <dd>{clock(sunset - sunrise)}</dd>
            <dd>{duration}</dd>
          </div>
        </dl>
      </div>
      <label className={styles.scrub}>
        <span>拖动翻日历</span>
        <input
          type="range"
          min={first}
          max={last}
          value={day}
          aria-valuetext={date(day) + ' ' + milestone}
          onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
        />
      </label>
      <div className={styles.dates} role="group" aria-label="跳到关键日期">
        {(
          [
            [first, '最早日落'],
            [solstice, '冬至'],
            [last, '最晚日出'],
          ] as const
        ).map(([i, title]) => (
          <button key={i} type="button" aria-pressed={day === i} onClick={() => onChange(i)}>
            {title}
          </button>
        ))}
      </div>
    </div>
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
  return (
    <section className={styles.study} aria-labelledby="drift-title">
      <div className={styles.heading}>
        <h3 id="drift-title">日落晚了，白天为何更短？</h3>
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
          {fixed
            ? '把每天的中点拨回首日时刻，负数表示提早。'
            : '两线相距越远，昼长与首日相差越多。'}
        </span>
      </p>
      <div className={styles.grid}>
        <div className={styles.plot}>
          <LiveChart
            input={series}
            height={292}
            theme={theme}
            translateInput={false}
            label={
              city.name +
              (fixed ? '固定白昼中点后' : '按北京时间') +
              '日出与日落相对首日的变化，单位分钟。可用日历逐日读取。'
            }
          />
        </div>
        <Daily city={city} day={day} fixed={fixed} onChange={setDay} />
      </div>
      <div className={styles.lesson}>
        <h4>{fixed ? '把钟拨回来' : '清晨少得更多'}</h4>
        {fixed ? (
          <p>
            固定中点后，冬至的日出和日落各向中间靠近约 {minutes(winter.dawn - winter.midpoint)}{' '}
            分钟，昼长和拨钟前一样。消失的是日出和日落一起向后挪的那段时间。图和日历显示假设时刻。
          </p>
        ) : (
          <p>
            从 {date(city.first)} 到冬至，{city.name}傍晚多了约 {Math.round(winter.dusk / 60000)}{' '}
            分钟白昼，清晨却少了约 {Math.round(winter.dawn / 60000)}{' '}
            分钟。固定中点，再看两条线怎么走。
          </p>
        )}
      </div>
    </section>
  );
}

function Latitude({ city }: { city: City }) {
  const [sameDates, setSameDates] = useState(false);
  const bars = useMemo(() => comparison(city, sameDates), [city, sameDates]);
  const unit = sameDates ? '分钟' : '天';
  const label = sameDates ? '11/24 到冬至的昼长缩短量' : '最早日落到最晚日出的间隔';
  const north = cities[0];
  const south = cities[cities.length - 1];
  const [wuhan, chengdu] = cities.filter((c) => c.lat === 30.6);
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
        {label}（{unit}） <span>按北纬从高到低排列，橙色标出{city.name}。</span>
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
                {minutes(city.fourWeeks.loss / 2)} 分钟，日落就{delta(city.fourWeeks.sunset)}钟。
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
          分钟日落。看日历，两地却同在 {date(wuhan.first)} 开始、{date(wuhan.last)} 结束，都是{' '}
          {wuhan.span} 天。
        </p>
      </div>
    </section>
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
                    {lat}°N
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
          从末日昼长减去首日昼长，取整到秒。七地的差值都不到 1 分钟。七地白昼最短的一天都落在 12 月
          22 日。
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
          用未取整的时刻找出这段时间内最早的日落与最晚的日出，再逐日核实这期间两者都比前一天晚。天数是日期差，不把起点算作一次推迟。以三亚为例，11
          月 24 日和 25 日的日落推算值相差不到 1 秒，换个坐标或模型就可能错开一天。
        </p>
        <p>
          昼长等于日落减日出，白昼中点取两者平均，与太阳过中天的时刻很接近。地轴倾斜，加上地球沿椭圆轨道运动，太阳两次过中天的间隔并不总是
          24 小时。这让日晷和匀速的钟表之间出现随日期变化的「均时差」。
        </p>
        <p>
          图中正值表示推迟，负值表示提早。日历按小时和分钟展示，变化量由原始值独立计算后取整或保留一位小数，直接用屏幕上的时刻相减可能略有不同。固定中点时，只平移每天的日出日落，保留当天昼长。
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
      <Notes />
    </article>
  );
}
