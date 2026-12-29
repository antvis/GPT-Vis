import type { CSSProperties } from 'react';
import styles from './almanac.module.css';
import { clock, date, minutes, solstice, type City, type readings } from './calendar';

type Book = ReturnType<typeof readings> & {
  city: City;
  fixed: boolean;
  day: number;
  onChange: (day: number) => void;
};

function difference(ms: number, duration: boolean, daily: boolean) {
  if (ms === 0) return '不变';
  const magnitude = Math.abs(ms);
  const direction = duration ? (ms > 0 ? '长' : '短') : ms > 0 ? '晚' : '早';
  // A sub-second difference can decide which day is the endpoint.
  if (daily || magnitude < 60000) {
    const value = magnitude < 1000 ? (magnitude / 1000).toFixed(3) : (magnitude / 1000).toFixed(1);
    return direction + ' ' + value + ' 秒';
  }
  return direction + ' ' + Math.abs(minutes(ms)).toFixed(1) + ' 分';
}

// The comparison interval always comes from the unmodified Beijing-time calendar.
function stops({ city, fixed }: Book): [number, string][] {
  return [
    [city.first, fixed ? '区间起点' : '最早日落'],
    [solstice, '冬至'],
    [city.last, fixed ? '区间终点' : '最晚日出'],
  ];
}

function milestone(book: Book) {
  return stops(book).find(([i]) => i === book.day)?.[1] ?? book.city.name;
}

export function Daily({ book }: { book: Book }) {
  const { city, day, fixed, days, onChange } = book;
  return (
    <div className={styles.daily}>
      <div className={styles.dayHead}>
        <h4 aria-live="polite" aria-atomic="true">
          <time dateTime={date(day, true).replaceAll('/', '-')}>{date(day)}</time>
          <span>{milestone(book)}</span>
        </h4>
        <div className={styles.step}>
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              aria-label={dir === -1 ? '前一天' : '后一天'}
              disabled={dir === -1 ? day === city.first : day === city.last}
              onClick={() => onChange(day + dir)}
            >
              <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d={dir === -1 ? 'M13 4l-6 6 6 6' : 'M7 4l6 6-6 6'}
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <div className={styles.readings} aria-live="polite" aria-atomic="true">
        <div className={styles.columns} aria-hidden="true">
          <span>{fixed ? '固定中点' : '北京时间'}</span>
          <span>时分</span>
          <span>比起点</span>
          <span>比昨天</span>
        </div>
        <dl>
          {['日出', '日落', '中点', '昼长'].map((label, i) => {
            const value = days[day][i];
            return (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{clock(value)}</dd>
                <dd>
                  <span className={styles.sr}>比起点</span>
                  {difference(value - days[city.first][i], i === 3, false)}
                </dd>
                <dd>
                  <span className={styles.sr}>比昨天</span>
                  {day === city.first ? '—' : difference(value - days[day - 1][i], i === 3, true)}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
      <div className={styles.dates} role="group" aria-label="跳到关键日期">
        {stops(book).map(([i, title]) => (
          <button key={i} type="button" aria-pressed={day === i} onClick={() => onChange(i)}>
            {title}
          </button>
        ))}
      </div>
    </div>
  );
}

export function MinuteCalendar({ book }: { book: Book }) {
  const { city, day, fixed, visible, exact, checks, onChange } = book;
  const { first, last, span } = city;
  const index = day - first;
  const pair = checks[index - 1];
  const jump = visible.find((i) => i > day) ?? visible[0];
  const status = !pair
    ? '起点，明天开始比较'
    : pair.rise && pair.set
      ? '同时推迟 ' + (visible.indexOf(day) + 1) + '/' + visible.length
      : pair.rise
        ? '仅日出推迟'
        : pair.set
          ? '仅日落推迟'
          : '均未推迟';
  return (
    <div className={styles.paper}>
      <div className={styles.paperIntro}>
        <h4>{fixed ? '一起变晚的日子消失了' : '时刻表上只看得出 ' + visible.length + ' 次'}</h4>
        <p>
          {fixed
            ? '中点不动，两端只能反向移动。即使不取整，同时推迟也只有 ' + exact + ' 次。'
            : '按原始时刻，两者连续 ' +
              exact +
              ' 天一起推迟。四舍五入到分后，上下两格都实心才算一次。'}
        </p>
        <div className={styles.shortcuts}>
          <button type="button" onClick={() => onChange(first + 1)}>
            看起点次日 →
          </button>
          {jump !== undefined && (
            <button type="button" onClick={() => onChange(jump)}>
              找下次同时推迟 →
            </button>
          )}
        </div>
      </div>
      <div className={styles.tape}>
        <div className={styles.tapeHead}>
          <strong>拖动翻日历</strong>
          <span>实心格表示取整后比昨天晚</span>
        </div>
        <div className={styles.ribbon}>
          <div aria-hidden="true">
            <span>日出</span>
            <span>日落</span>
          </div>
          <div
            className={styles.track}
            style={
              {
                '--step': 100 / (span + 1) + '%',
                '--pos': ((index + 0.5) * 100) / (span + 1) + '%',
              } as CSSProperties
            }
          >
            <div className={styles.marks} aria-hidden="true">
              <span className={styles.origin} />
              {checks.map(({ rise, set }, i) => (
                <span key={i}>
                  <i data-later={rise} />
                  <i data-later={set} />
                </span>
              ))}
            </div>
            <input
              type="range"
              min={first}
              max={last}
              value={day}
              aria-label="拖动翻日历"
              aria-valuetext={[
                fixed ? '固定白昼中点' : '北京时间',
                date(day),
                milestone(book),
                pair ? '取整到分后' + status : status,
              ].join('，')}
              onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
            />
          </div>
        </div>
        <div className={styles.ends}>
          <span>{date(first)}</span>
          <strong>
            {date(day)} · {pair ? '取整后' : ''}
            {status}
          </strong>
          <span>{date(last)}</span>
        </div>
      </div>
    </div>
  );
}
