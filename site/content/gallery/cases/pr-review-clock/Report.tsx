'use client';

import { useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import { exampleChartTheme } from '../../../../app/gallery/official-example-theme';
import { groups } from './data';
import styles from './report.module.css';

const theme = exampleChartTheme(
  'review-clock',
  'Review clock',
  {
    paper: '#f6f4ea',
    surface: '#ffffff',
    ink: '#172542',
    muted: '#475569',
    rule: '#d6dbe4',
    accent: '#384fcc',
    signal: '#ffffff',
    tint: '#e0e6ff',
  },
  ['#ffb44c'],
  false,
);

function duration(hours: number | null) {
  if (hours === null) return '—';
  if (hours < 1 / 60) return Math.round(hours * 3600) + ' 秒';
  if (hours < 1) return Math.round(hours * 60) + ' 分钟';
  return hours < 24 ? hours.toFixed(1) + ' 小时' : (hours / 24).toFixed(1) + ' 天';
}

const pull = 'https://github.com/antvis/G2/pull/';

export default function Report() {
  const [group, setGroup] = useState(0);
  const { label, rows, bars, merged, withinDay, reviewed, early, firstReview } = groups[group];
  const longest = rows[0];

  return (
    <article className={styles.page}>
      <header>
        <b>G2　/　PR 观察手记</b>
        <span>2026.01 — 06　·　UTC</span>
      </header>
      <h2>只改了 17 行，却等了近 34 天</h2>
      <p>
        2026 年上半年，AntV G2 仓库中，改动不超过 50 行的 PR 有 15 个，12 个在一天内合并。
        <a href={pull + 7284}>#7284</a> 却等了一个多月。反过来，改动达 782 行的
        <a href={pull + 7304}> #7304</a> 用了不到 18 小时。
      </p>

      <h3>
        已合并 PR 的中位用时 <small>选择改动规模，查看分布和原始记录</small>
      </h3>
      <div role="group" aria-label="改动行数" className={styles.tabs}>
        {groups.map((item, i) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={i === group}
            onClick={() => setGroup(i)}
          >
            <span>{item.label}</span>
            <strong>{duration(item.median)}</strong>
            <small>
              已合并 {item.merged} / {item.rows.length}
            </small>
          </button>
        ))}
      </div>

      <div className={styles.grid}>
        <section>
          <h3>
            从创建到合并 <small>单位：个 PR</small>
          </h3>
          <LiveChart
            key={group}
            input={{ type: 'bar', data: bars, label: true }}
            height={228}
            label={label + '，' + bars.map((b) => b.category + ' ' + b.value + ' 个').join('，')}
            theme={theme}
            translateInput={false}
          />
          <small>区间含下限、不含上限。未合并单列。</small>
        </section>
        <aside aria-live="polite">
          <h3>{label} · 首次用户评审中位用时</h3>
          <strong>{duration(firstReview)}</strong>
          <p>
            {reviewed} 个 PR 有用户评审，其中 {early} 个在一小时内收到评审。
          </p>
          <hr />
          <p>
            本组共 {rows.length} 个 PR，{withinDay} 个在一天内合并，{rows.length - merged}{' '}
            个截至快照仍未合并。
          </p>
        </aside>
      </div>

      <h3>
        最长的一次等待 <small>按合并耗时降序，未合并排在最后。可横向滚动查看评审记录。</small>
      </h3>
      <p>
        本组已合并记录中，<a href={pull + longest.number}>#{longest.number}</a> 用时最长，达{' '}
        {duration(longest.merge)}。
        {longest.first === null
          ? '没有符合口径的用户评审记录，无法据此推断它在等谁。'
          : '第一条用户评审出现在创建后 ' + duration(longest.first) + '。'}
      </p>
      <div
        className={styles.scroll}
        key={label}
        tabIndex={0}
        role="region"
        aria-label="PR 明细，可滚动查看"
      >
        <table>
          <thead>
            <tr>
              {['PR', '增删行数', '合并用时', '首次评审', '评审次数'].map((x) => (
                <th scope="col" key={x}>
                  {x}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.number}>
                <th scope="row">
                  <a href={pull + row.number}>#{row.number}</a>
                </th>
                <td>{row.lines}</td>
                <td>{row.merge === null ? '未合并' : duration(row.merge)}</td>
                <td>{duration(row.first)}</td>
                <td>{row.reviews}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <footer>
        <b>如何读这组数</b>
        <p>
          GitHub GraphQL 快照取自 2026 年 12 月 18 日。范围为 antvis/G2 在 2026 年上半年创建的 29
          个公开 PR。改动量取快照时的新增与删除行数之和。50 行用于分组，不代表评审标准。
        </p>
        <p>
          时间均从 PR 创建起算。评审只统计 GitHub 标记为 User 的账号正式提交的 Review，排除 Bot
          和普通评论。横线表示没有相应记录。合并中位数仅计算已合并的
          PR，未合并包含已关闭但未合入的记录。四个未合并的 PR
          都在大改动组，比较中位数时要考虑这部分缺失。单仓样本无法证明等待由改动规模造成。
        </p>
      </footer>
    </article>
  );
}
