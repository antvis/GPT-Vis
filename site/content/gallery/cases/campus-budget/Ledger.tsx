'use client';

import { useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import { exampleChartTheme } from '../../../../app/gallery/official-example-theme';
import { budget, categories, chart, days, spent, sum, weekday, weekend } from './data';
import s from './ledger.module.css';

const theme = exampleChartTheme(
  'campus-budget',
  '校园账本',
  {
    paper: '#f6f4eb',
    surface: '#ffffff',
    ink: '#143931',
    muted: '#4c645e',
    rule: '#dbe5df',
    accent: '#147465',
    signal: '#f49352',
    tint: '#fae5ba',
  },
  ['#e97537'],
  true,
);
const gap = weekend.average - weekday.average;
const leisure = categories.indexOf('休闲');
const target = spent - budget;
const limit = weekend.totals[leisure];
const money = (n: number) => n.toLocaleString('zh-CN');

export default function Ledger() {
  const [saved, setSaved] = useState(target);
  const balance = saved - target;
  return (
    <article className={s.book}>
      <header>
        <div className={s.kicker}>
          校园账本　/　2026.06 <span>模拟数据 · 30 天</span>
        </div>
        <h2>
          8 天周末，花掉了月预算的 <em>{(100 * weekend.total) / budget}%</em>
        </h2>
        <p>
          周末共花 {weekend.total} 元，剩下的 {budget - weekend.total} 元没能覆盖 22 个工作日的{' '}
          {weekday.total} 元开销。
        </p>
        <div className={s.totals}>
          {['月预算', '实际支出', '超出预算'].map((label, i) => (
            <div key={label}>
              {label}
              <strong>¥{money([budget, spent, target][i])}</strong>
            </div>
          ))}
        </div>
      </header>
      <div className={s.layout}>
        <section>
          <h3>周末一天，多花的 {gap} 元去了哪？</h3>
          <p>
            日均支出 · 元 / 天　工作日 {weekday.average} 元，周末 {weekend.average} 元
          </p>
          <LiveChart
            input={chart}
            theme={theme}
            height={255}
            translateInput={false}
            label="工作日和周末日均消费对比，餐饮 28 和 42 元，休闲 4 和 30 元，交通 2 和 10 元，日用 4 和 6 元，学习 4 和 2 元"
          />
          <p className={s.note}>
            <b>休闲占差额的一半以上。</b> 周末休闲日均从 4 元升至 30 元，多出的 26
            元比餐饮和交通的增量合计还多 4 元。
          </p>
        </section>
        <section className={s.receipt}>
          <h3>周末休闲，少花多少够用？</h3>
          <p>只调整 8 天的休闲总额，其他支出保持不变。</p>
          <label>
            合计少花 <b>{saved} 元</b>
            <input
              type="range"
              min="0"
              max={limit}
              value={saved}
              aria-label="周末休闲合计少花金额（元）"
              onChange={(e) => setSaved(+e.target.value)}
            />
          </label>
          <div className={s.actions}>
            {[
              [0, '原账单'],
              [target, '刚好不超'],
              [limit, '全部省下'],
            ].map(([amount, text]) => (
              <button
                type="button"
                key={amount}
                aria-pressed={saved === amount}
                onClick={() => setSaved(Number(amount))}
              >
                {text}
              </button>
            ))}
          </div>
          <div className={s.line}>
            周末休闲剩余 <b>¥{limit - saved}</b>
          </div>
          <div className={s.line}>
            试算月支出 <b>¥{money(spent - saved)}</b>
          </div>
          <output aria-live="polite">
            {balance < 0 ? '仍超预算' : '月末结余'} <b>¥{Math.abs(balance)}</b>
          </output>
          <p>要守住预算，周末休闲平均每天最多花 {(limit - target) / weekend.count} 元。</p>
        </section>
      </div>
      <details>
        <summary>核对逐日账单与分类合计（元）</summary>
        <p>
          只统计日常生活费，不含住宿和学费。周六、周日用橙色标出。各类日均按对应天数计算，零支出日也计入。
        </p>
        <div className={s.scroll}>
          <table>
            <thead>
              <tr>
                {['日期', ...categories, '合计'].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((day) => (
                <tr key={day.date} className={day.weekend ? s.orange : undefined}>
                  <th scope="row">
                    6/{day.date}
                    {day.weekend ? ' 周末' : ''}
                  </th>
                  {day.values.map((v, i) => (
                    <td key={categories[i]}>{v}</td>
                  ))}
                  <td>{sum(day.values)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">全月</th>
                {categories.map((c, i) => (
                  <td key={c}>{weekday.totals[i] + weekend.totals[i]}</td>
                ))}
                <td>{spent}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </details>
    </article>
  );
}
