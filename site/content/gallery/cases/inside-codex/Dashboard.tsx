'use client';

import { useEffect, useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import { exampleChartTheme } from '../../../../app/gallery/official-example-theme';
import data from './data.json';
import s from './trace.module.css';

const mint = '#63e6c2',
  purple = '#a997ff',
  gold = '#ffbe72';
const theme = exampleChartTheme(
  'inside-codex',
  'Inside Codex',
  {
    paper: '#0b1019',
    surface: '#121a27',
    ink: '#eef3fc',
    muted: '#adbbcf',
    rule: '#304058',
    accent: mint,
    signal: '#fff',
    tint: purple,
  },
  [purple, gold, '#77baff'],
  true,
);
const kinds = ['全部', ...new Set(data.map((r) => r.kind))];
const colors: Record<string, string> = { 读取源码: mint, 语法检查: purple, 查看样例: gold };
const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });
const pct = (n: number) => (100 * n).toFixed(1) + '%';
const num = (id: number) => String(id).padStart(2, '0');
type Run = (typeof data)[number];
const total = (r: Run) => r.input_tokens + r.output_tokens;
const avg = (rows: Run[], get: (row: Run) => number) =>
  rows.reduce((a, b) => a + get(b), 0) / rows.length;
const hit = (rows: Run[]) =>
  pct(avg(rows, (r) => r.cached_input_tokens) / avg(rows, (r) => r.input_tokens));
const failures = (r: Run) => r.events.filter((e) => e.failed).length;
const types = Array.from(new Set(data.flatMap((r) => r.events.map((e) => e.tool))));
const longest = (rows: Run[]) => rows.reduce((a, b) => (a.seconds >= b.seconds ? a : b));

function Detail({ run }: { run: Run }) {
  const [at, setAt] = useState(run.seconds);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setAt((v) => Math.min(v + 0.2, run.seconds)), 50);
    return () => clearInterval(timer);
  }, [playing, run.seconds]);
  const done = at >= run.seconds;
  useEffect(() => {
    if (done && playing) {
      const id = setTimeout(() => setPlaying(false), 0);
      return () => clearTimeout(id);
    }
  }, [done, playing]);
  const shown = run.events.filter((e) => e.end <= at);
  return (
    <section className={s.detail} aria-label="单次轨迹">
      <div className={s.head}>
        <h3>
          <span>#{num(run.id)}</span> {run.name}
        </h3>
        <small>
          {run.kind} · {run.seconds.toFixed(2)} s
        </small>
      </div>
      <div className={s.player}>
        <button
          onClick={() => {
            if (done) setAt(0);
            setPlaying(!playing);
          }}
        >
          {playing ? 'Ⅱ 暂停' : '▶ 回放'} · 4×
        </button>
        <input
          aria-label="回放时间（秒）"
          type="range"
          min={0}
          max={run.seconds}
          step={0.01}
          value={at}
          onChange={(e) => {
            setPlaying(false);
            setAt(+e.target.value);
          }}
        />
        <output>{at.toFixed(2)} s</output>
      </div>
      <ol className={s.log}>
        <li>
          <time>0.00 s</time>启动 CLI
        </li>
        {run.events.map((e, i) => (
          <li key={i} style={{ opacity: e.end > at ? 0.48 : 1 }}>
            <time>{e.end.toFixed(2)} s</time>
            <b style={{ color: colors[e.tool] }}>{e.tool}</b>
            <small>{e.end > at ? '等待' : e.failed ? '失败' : '完成'}</small>
          </li>
        ))}
        <li style={{ opacity: done ? 1 : 0.48 }}>
          <time>{run.seconds.toFixed(2)} s</time>回合结束
        </li>
      </ol>
      <div aria-live="polite" className={s.result}>
        {done ? (
          <>
            {fmt(run.input_tokens)} 输入 · {hit([run])} 已缓存 · {fmt(run.output_tokens)} 输出
          </>
        ) : (
          <>
            已记录 {shown.length} / {run.events.length} 次调用，回合结束时显示用量
          </>
        )}
      </div>
    </section>
  );
}

export default function Dashboard() {
  const [kind, setKind] = useState('全部');
  const [id, setId] = useState(longest(data).id);
  const [cache, setCache] = useState(false);
  const rows = kind === '全部' ? data : data.filter((r) => r.kind === kind);
  const active = rows.find((r) => r.id === id) ?? longest(rows);
  const limit = Math.ceil(Math.max(...data.map((r) => r.seconds)) / 10) * 10;
  const allEvents = rows.flatMap((r) => r.events);
  const failed = allEvents.filter((e) => e.failed).length;
  const groups = kinds
    .slice(1)
    .filter((k) => kind === '全部' || kind === k)
    .map((k) => ({ k, runs: rows.filter((r) => r.kind === k) }));
  const tokenData = groups.flatMap(({ k, runs }) => [
    {
      category: k,
      group: '已缓存输入',
      value: Math.round(avg(runs, (r) => r.cached_input_tokens)),
    },
    {
      category: k,
      group: '未缓存输入',
      value: Math.round(avg(runs, (r) => r.input_tokens - r.cached_input_tokens)),
    },
    { category: k, group: '输出', value: Math.round(avg(runs, (r) => r.output_tokens)) },
  ]);
  const peak = groups.reduce((a, b) => (avg(a.runs, total) >= avg(b.runs, total) ? a : b));
  const slow = longest(rows);
  const maxCalls = Math.max(...rows.map((r) => r.events.length));
  return (
    <article className={s.frame}>
      <header className={s.hero}>
        <div className={s.brand}>
          <svg
            width="32"
            height="22"
            viewBox="0 0 32 22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            aria-hidden="true"
          >
            <path d="M0 12h6l4-9 6 16 5-12 4 5h7" />
          </svg>{' '}
          INSIDE CODEX <span>/</span> TRACE LAB
        </div>
        <h2>工具调得越多，任务就越慢吗？</h2>
        <p>
          同样写单元测试，#04 调用 3 次工具，耗时 27.50 秒。#10 只调用 2 次，却用了 56.17
          秒。选择轨迹，回放这 {data.length} 次 Python 练习。
        </p>
        <div className={s.wave} aria-hidden="true">
          {Array.from({ length: 52 }, (_, i) => (
            <i
              key={i}
              style={{
                height:
                  Math.round(6 + Math.abs(Math.sin(i * 0.27) * Math.cos(i * 0.12)) * 95) + '%',
              }}
            />
          ))}
        </div>
      </header>
      <div className={s.tabs} role="group" aria-label="任务类型">
        {kinds.map((k) => (
          <button
            key={k}
            aria-pressed={kind === k}
            onClick={() => {
              setKind(k);
              setId(longest(data.filter((r) => k === '全部' || r.kind === k)).id);
            }}
          >
            {k}
          </button>
        ))}
      </div>
      <div className={s.stats}>
        {[
          ['平均耗时', avg(rows, (r) => r.seconds).toFixed(2) + ' s', rows.length + ' 次运行'],
          ['平均 Token', fmt(avg(rows, total)), '输入与输出合计'],
          ['输入缓存占比', hit(rows), '按输入量加权'],
          ['工具调用', allEvents.length, failed + ' 次失败'],
        ].map(([label, value, note]) => (
          <div key={label}>
            <small>{label}</small>
            <strong>{value}</strong>
            <small>{note}</small>
          </div>
        ))}
      </div>
      <div className={s.grid}>
        <section className={s.box}>
          <div className={s.head}>
            <h3>执行轨迹</h3>
            <small>从启动起计时 · 秒</small>
          </div>
          <div className={s.legend}>
            {types.map((t) => (
              <span key={t}>
                <i style={{ background: colors[t] ?? '#adc3ff' }} />
                {t} {allEvents.filter((e) => e.tool === t).length}
              </span>
            ))}
          </div>
          <div className={s.ruler}>
            {[0, 1, 2, 3, 4].map((n) => (
              <span key={n}>{(n * limit) / 4}</span>
            ))}
          </div>
          {rows.map((r) => (
            <button
              key={r.id}
              className={s.row}
              aria-pressed={r.id === active.id}
              onClick={() => setId(r.id)}
            >
              <span>
                #{num(r.id)}　{r.kind}
              </span>
              <span className={s.track}>
                <i style={{ width: pct(r.seconds / limit) }} />
                {r.events.map((e, i) => (
                  <b
                    key={i}
                    style={{
                      left: pct(e.end / limit),
                      background: e.failed ? '#ff7979' : (colors[e.tool] ?? '#adc3ff'),
                      top: i % 2 ? '52%' : '18%',
                    }}
                  />
                ))}
              </span>
              <span>{r.seconds.toFixed(2)}</span>
            </button>
          ))}
          <p>
            横条为整轮耗时，色标表示工具结束的时刻。{slow.name}用时最长，共调用 {slow.events.length}{' '}
            次工具。
          </p>
        </section>
        <Detail key={active.id} run={active} />
      </div>
      <div className={s.charts}>
        <section className={s.box}>
          <div className={s.head}>
            <h3>{cache ? '输入缓存占比' : '平均 Token 构成'}</h3>
            <button onClick={() => setCache((v) => !v)}>{cache ? '看用量' : '看缓存占比'} ⇄</button>
          </div>
          <LiveChart
            key={kind + String(cache)}
            theme={theme}
            translateInput={false}
            height={238}
            label={cache ? '各类任务输入缓存占比，百分比' : '每轮平均输入、缓存及输出量'}
            input={
              cache
                ? {
                    type: 'bar',
                    data: groups.map(({ k, runs }) => ({
                      category: k,
                      value: parseFloat(hit(runs)),
                    })),
                    axisYTitle: '%',
                  }
                : { type: 'column', stack: true, label: false, data: tokenData }
            }
          />
          <p>
            {cache
              ? groups.map(({ k, runs }) => k + ' ' + hit(runs)).join(' · ')
              : peak.k +
                '平均每轮使用 ' +
                fmt(avg(peak.runs, total)) +
                ' 个 Token，其中输出 ' +
                fmt(avg(peak.runs, (r) => r.output_tokens)) +
                ' 个。缓存输入已包含在总输入中。'}
          </p>
        </section>
        <section className={s.box}>
          <div className={s.head}>
            <h3>调用次数与耗时</h3>
            <small>每个点代表一轮</small>
          </div>
          <LiveChart
            key={kind}
            theme={theme}
            translateInput={false}
            height={238}
            label="横轴为工具调用次数，纵轴为总耗时（秒）"
            input={{
              type: 'scatter',
              axisXTitle: '调用次数',
              axisYTitle: '耗时 (s)',
              data: rows.map((r) => ({
                x: r.events.length,
                y: r.seconds,
                group: failures(r) ? '有失败' : '无失败',
              })),
            }}
          />
          <p>
            调用最多的任务用了 {maxCalls} 次工具。
            {failed
              ? '失败事件包含在总次数内。'
              : '当前样本未观察到工具失败，无法比较失败带来的耗时差异。'}
            重合点可在明细中逐一核对。
          </p>
        </section>
      </div>
      <details className={s.notes}>
        <summary>查看 {rows.length} 条实验明细与统计方法</summary>
        <div className={s.table}>
          <table>
            <thead>
              <tr>
                {['任务', '耗时 (s)', '调用', '失败', '输入', '缓存输入', '输出'].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    #{num(r.id)} {r.name}
                  </td>
                  <td>{r.seconds.toFixed(2)}</td>
                  <td>{r.events.length}</td>
                  <td>{failures(r)}</td>
                  <td>{fmt(r.input_tokens)}</td>
                  <td>{fmt(r.cached_input_tokens)}</td>
                  <td>{fmt(r.output_tokens)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Windows · Codex CLI 0.179.0-alpha.5.1 · Python
          3.8。每题在独立目录发起一次只读请求，通过本地 MCP 工具读取源码、查看输入输出样例或解析
          Python 语法。实验只记录调用行为，未运行生成的代码，也未评定答案正确率。
        </p>
        <p>
          Python 以单调时钟记录进程启动到收到 turn.completed
          的时间，包含启动、网络与排队等待。事件时间按本地收到 JSONL
          的时刻估算。仅计具体工具完成事件，排除外层重复通知。缓存占比为缓存输入总量除以输入总量。每类仅两题，部分运行并行，结果只描述这批样本。
        </p>
      </details>
    </article>
  );
}
