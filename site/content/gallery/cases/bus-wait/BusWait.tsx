'use client';

import { BusFront, ChevronDown, GripVertical } from 'lucide-react';
import { useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import { exampleChartTheme } from '../../../../app/gallery/official-example-theme';
import styles from './bus.module.css';
import { cycle, regular, schedule } from './model';

const theme = exampleChartTheme(
  'bus-wait',
  '候车时间',
  {
    paper: '#f7f7f5',
    surface: '#f7f7f5',
    ink: '#19181a',
    muted: '#57575a',
    rule: '#d7d6d5',
    accent: '#d0106f',
    signal: '#d0106f',
    tint: '#f7dce9',
  },
  ['#a6a5a8'],
  true,
);

const baseline = schedule(regular);
const clock = (minute: number) => '08:' + String(minute).padStart(2, '0');
const ticks = Array.from({ length: cycle + 1 }, (_, minute) => minute);
const waitCurve = ticks.slice(1, -1).map((minute) => ({
  time: clock(minute),
  value: schedule(minute).mean,
}));
const minimum = {
  type: 'point',
  data: waitCurve[regular - 1],
  pulse: false,
  style: { fill: '#d0106f', stroke: '#d0106f', size: 5 },
};

export default function BusWait() {
  const [second, setSecond] = useState(2);
  const current = schedule(second);
  const even = second === regular;
  // Keep the selected point's leader clear of the minimum label on small screens.
  const minimumLabel =
    Math.abs(second - regular) >= 5 ? `${clock(regular)} · ${baseline.mean} 分钟` : undefined;
  const extra = Number((current.mean - baseline.mean).toFixed(2));
  const share = (current.longer * 100) / cycle;
  const data = [0, 5, 10, 15].flatMap((start) =>
    [current, baseline].map(({ over }, i) => ({
      category: `${start}–${start + 5}`,
      group: i === 0 ? '当前班次' : '均匀发车',
      value: over(start) - over(start + 5),
    })),
  );

  return (
    <article className={styles.poster}>
      <header className={styles.hero} data-enter="">
        <div className={styles.scene} aria-hidden="true" />
        <div className={styles.route}>
          <BusFront size={21} strokeWidth={2} aria-hidden="true" />
          <span>10 路</span>
          <span>候车实验</span>
        </div>
        <div className={styles.score} aria-live="polite" aria-atomic="true">
          <h2>平均等车时间</h2>
          <div className={styles.reading}>
            <strong>{current.mean}</strong> 分钟
          </div>
          <p>
            {even ? (
              '每 10 分钟一班，等待时间最短'
            ) : (
              <>
                比均匀发车多等 <b>{extra} 分钟</b>
              </>
            )}
          </p>
        </div>
      </header>
      <section className={styles.control}>
        <div className={styles.toolbar}>
          <h3>
            第二班发车 <span>{clock(second)}</span>
          </h3>
          <div className={styles.presets} role="group" aria-label="发车间隔预设">
            {[2, 5, 10].map((minute) => (
              <button
                type="button"
                key={minute}
                aria-pressed={second === minute}
                onClick={() => setSecond(minute)}
              >
                {minute} + {cycle - minute} 分
              </button>
            ))}
          </div>
        </div>
        <div className={styles.track}>
          <div className={styles.line} aria-hidden="true">
            {ticks.map((minute) => (
              <i key={minute} className={minute % 5 === 0 ? styles.major : undefined}>
                {minute % 5 === 0 && <span>{clock(minute)}</span>}
              </i>
            ))}
            <div className={styles.thumb} style={{ left: `${(second * 100) / cycle}%` }}>
              <GripVertical size={20} strokeWidth={2.6} />
            </div>
          </div>
          <input
            type="range"
            min={1}
            max={cycle - 1}
            value={second}
            onChange={(event) => setSecond(event.target.valueAsNumber)}
            aria-label="调整第二班车的发车时间"
            aria-valuetext={clock(second)}
          />
        </div>
        <p className={styles.insight}>
          {even ? (
            '两段间隔各占 10 分钟，乘客落在任一段的概率都是 50%。'
          ) : (
            <>
              {second < regular ? clock(second) : clock(0)} 至{' '}
              {second < regular ? clock(cycle) : clock(second)} 的间隔长达 {current.longer}{' '}
              分钟。随机到站的乘客中，<b>{share}%</b> 会赶上这段空档。
            </>
          )}
        </p>
      </section>
      <section className={styles.analysis}>
        <div className={styles.finding}>
          <h3>每 100 人中，预计有</h3>
          <div className={styles.count}>
            <strong key={current.over(10)}>{current.over(10)}</strong> 人
          </div>
          <p>等车超过 10 分钟</p>
          <details>
            <summary>
              平均等候时间怎么算？
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <p>每 20 分钟重复发车。乘客均匀随机到站，都能坐上下一班车。</p>
            <p>每段平均等候时间是间隔的一半。按乘客落入各段的概率加权。</p>
            <b>
              {second}/20 × {second / 2} + {cycle - second}/20 × {(cycle - second) / 2} ={' '}
              {current.mean} 分钟
            </b>
          </details>
        </div>
        <div className={styles.chart}>
          <h3>不同等车时长的人数分布</h3>
          <LiveChart
            label={`每百人中各等候时长的人数。${data.map((d) => d.group + d.category + ' 分钟 ' + d.value + ' 人').join('，')}。`}
            input={{
              type: 'column',
              group: true,
              label: false,
              axisXTitle: '等车时间（分钟）',
              data,
            }}
            theme={theme}
            height={246}
            translateInput={false}
          />
        </div>
      </section>
      <section className={styles.analysis}>
        <div className={styles.finding}>
          <h3>第二班车几点发，乘客等得最短？</h3>
          <div className={styles.count}>
            <strong>{clock(regular)}</strong>
          </div>
          <p>
            每隔 {regular} 分钟发一班，平均等 {baseline.mean} 分钟。
          </p>
        </div>
        <div className={styles.chart}>
          <h3>发车时间与平均等车时长</h3>
          <LiveChart
            label={`第二班车在 ${clock(second)} 发车，平均等 ${current.mean} 分钟。曲线最低点为 ${clock(regular)}，平均等 ${baseline.mean} 分钟。`}
            input={{
              type: 'line',
              axisXTitle: '第二班发车时间',
              axisYTitle: '平均等车时间（分钟）',
              data: waitCurve,
              annotations: [
                ...(even ? [] : [{ ...minimum, label: minimumLabel }]),
                {
                  type: 'point',
                  data: waitCurve[second - 1],
                  label: `${clock(second)} · ${current.mean} 分钟`,
                  dropTo: ['x'],
                  pulse: false,
                  style: { fill: '#171619', stroke: '#171619', size: 5 },
                },
              ],
            }}
            theme={theme}
            height={246}
            translateInput={false}
          />
        </div>
      </section>
    </article>
  );
}
