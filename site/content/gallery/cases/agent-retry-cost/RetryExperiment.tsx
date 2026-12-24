'use client';

import { useMemo, useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import { exampleChartTheme } from '../../../../app/gallery/official-example-theme';
import styles from './experiment.module.css';
import { retryRounds } from './model';

const defaults = { failure: 20, persistent: 50, round: 2 };
const format = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 });

function quantity(value: number) {
  return value > 0 && value < 0.01 ? '<0.01' : format.format(value);
}

const chartTheme = exampleChartTheme(
  'gallery-agent-retry-cost',
  '工具调用重试',
  {
    paper: '#f3f0e8',
    surface: '#fffdf8',
    ink: '#142f29',
    muted: '#51665d',
    rule: '#d7ded3',
    accent: '#1b684f',
    signal: '#eab268',
    tint: '#e8efe5',
  },
  [],
  true,
);

export default function RetryExperiment() {
  const [failure, setFailure] = useState(defaults.failure);
  const [persistent, setPersistent] = useState(defaults.persistent);
  const [selected, setSelected] = useState(defaults.round);
  const rounds = useMemo(() => retryRounds(failure / 100, persistent / 100), [failure, persistent]);
  const current = rounds[selected - 1];
  const chart = useMemo(
    () => ({
      type: 'column',
      label: false,
      annotations: [{ type: 'highlight', data: { category: `第 ${selected} 轮` } }],
      data: rounds.flatMap(({ round, cost }) =>
        cost === null ? [] : [{ category: `第 ${round} 轮`, value: cost }],
      ),
    }),
    [rounds, selected],
  );

  return (
    <article className={styles.experiment} data-retry-experiment>
      <header className={styles.hero}>
        <div>
          <p className={styles.kicker}>AI Agent 工具调用 · 模拟实验</p>
          <h2>多救回一次，要重试多少次？</h2>
          <p>每轮只重试上一轮仍然失败的调用。改变失败条件，看看多加一轮能挽回多少次成功。</p>
        </div>
        <div className={styles.heroMetric} aria-live="polite">
          <span>第 {selected} 轮 · 每挽回一次成功</span>
          <strong>
            {current.cost === null ? (
              '无新增成功'
            ) : (
              <>
                {quantity(current.cost)} <small>次重试</small>
              </>
            )}
          </strong>
        </div>
      </header>

      <div className={styles.body}>
        <section className={styles.controls} aria-label="模拟参数">
          <label>
            <span>
              首次失败率 <strong>{failure}%</strong>
            </span>
            <input
              type="range"
              min="0"
              max="99"
              value={failure}
              onChange={(event) => setFailure(Number(event.target.value))}
            />
          </label>
          <label>
            <span>
              首次失败中持续失败的比例 <strong>{persistent}%</strong>
            </span>
            <input
              type="range"
              min="0"
              max="100"
              value={persistent}
              onChange={(event) => setPersistent(Number(event.target.value))}
            />
          </label>
          <button
            type="button"
            className={styles.reset}
            onClick={() => {
              setFailure(defaults.failure);
              setPersistent(defaults.persistent);
              setSelected(defaults.round);
            }}
          >
            恢复默认
          </button>
        </section>

        <section className={styles.panel}>
          <div className={styles.chartHeading}>
            <h3>每轮挽回一次成功的成本</h3>
            <span>单位：重试次数</span>
          </div>
          {chart.data.length > 0 ? (
            <LiveChart
              input={chart}
              theme={chartTheme}
              height={228}
              translateInput={false}
              label="各轮每多挽回一次成功所需的重试次数"
            />
          ) : (
            <p className={styles.empty}>
              {failure === 0 ? '没有首次失败，无需重试。' : '所有失败都会持续，重试无法挽回调用。'}
            </p>
          )}
          <div className={styles.rounds} role="group" aria-label="选择要查看的重试轮次">
            {rounds.map(({ round, cost }) => (
              <button
                type="button"
                key={round}
                aria-pressed={selected === round}
                onClick={() => setSelected(round)}
              >
                第 {round} 轮 <strong>{cost === null ? '无新增成功' : quantity(cost)}</strong>
              </button>
            ))}
          </div>
          <p className={styles.readout}>
            每 100 次初始调用，第 {selected} 轮预计发出 <strong>{quantity(current.retries)}</strong>{' '}
            次重试， 挽回 <strong>{quantity(current.recovered)}</strong> 次成功。
          </p>
        </section>
        <details className={styles.method}>
          <summary>模拟假设与计算口径</summary>
          <p>持续失败组在所有轮次都失败。其余调用的每次尝试相互独立。</p>
          <p>
            先用首次失败率乘以持续失败比例，得到持续失败组占全部调用的比例。再用首次失败率减去这个比例，并除以其余组的比例，得到其余组的单次失败率。
          </p>
          <p>
            每轮成本等于当轮发出的重试次数除以当轮新增的成功次数。所有数字都是模型期望值，计算使用未舍入的数据。
          </p>
        </details>
      </div>
    </article>
  );
}
