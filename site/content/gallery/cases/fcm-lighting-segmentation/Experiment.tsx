'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import s from './experiment.module.css';
import { baseline, height, run, tolerance, truth, width } from './fcm';

const theme = {
  id: 'fcm-lab',
  label: '灰度实验',
  baseTheme: 'default' as const,
  tokens: {
    colorDefault: '#007568',
    category10: ['#007568', '#a6bbbb'],
    colorBackground: '#fcfdfc',
    colorText: '#253436',
    colorStroke: '#dce4e3',
  },
  style: { mark: { line: { shape: 'line' as const, lineWidth: 3 } } },
};
type Result = ReturnType<typeof run>;
const count = (n: number) => n.toLocaleString('en-US');
const ratio = (r: Result) => (100 * r.iou).toFixed(2) + '%';
const fields = [
  ['noise', '噪声半幅', [0, 8, 16, 32]],
  ['c', '聚类数 c', [2, 3, 4]],
  ['m', '模糊指数 m', [1.5, 2, 2.5]],
  ['limit', '迭代上限', [5, 20, 50, 100, 200]],
] as const;

function Frame({
  result,
  mode,
  label,
  alt,
}: {
  result: Result;
  mode: number;
  label: string;
  alt: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const image = ctx.createImageData(width, height);
    const { gray, mask } = result;
    for (let i = 0; i < gray.length; i++) {
      const value = mode === 1 ? mask[i] * 255 : gray[i];
      const j = i * 4;
      image.data[j] = image.data[j + 1] = image.data[j + 2] = value;
      image.data[j + 3] = 255;
      if (mode === 2 && mask[i] !== truth[i]) {
        image.data[j] = mask[i] ? 255 : 43;
        image.data[j + 1] = mask[i] ? 132 : 145;
        image.data[j + 2] = mask[i] ? 43 : 255;
      }
    }
    ctx.putImageData(image, 0, 0);
    if (mode === 2) {
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, 52, 0, 2 * Math.PI);
      ctx.strokeStyle = '#fff';
      ctx.setLineDash([4, 3]);
      ctx.stroke();
    }
  }, [mode, result]);
  return (
    <figure>
      <figcaption>
        <b>0{mode + 1}</b>
        {label}
      </figcaption>
      <canvas width={width} height={height} ref={ref} role="img" aria-label={alt} />
    </figure>
  );
}

export default function Experiment() {
  const [options, setOptions] = useState(baseline);
  const [level, setLevel] = useState(80);
  const [compare, setCompare] = useState(false);
  const scan = useMemo(() => Array.from({ length: 19 }, (_, i) => run(i * 5, options)), [options]);
  const percent = compare ? 0 : level;
  const r = scan[percent / 5];
  const { tp, fp, fn, tn, moves, threshold } = r;
  const move = moves[moves.length - 1];
  const data = useMemo(
    () =>
      scan.map((item) => ({
        group: '实测 IoU',
        time: item.percent + '%',
        value: Number((item.iou * 100).toFixed(2)),
      })),
    [scan],
  );
  const input = useMemo(
    () => ({
      type: 'line',
      // LiveChart auto-scales lines. All scans include perfect overlap at 0% lighting loss.
      data: [...data, ...data.map(({ time }) => ({ time, group: '无重合基线', value: 0 }))],
      axisYTitle: 'IoU (%)',
      annotations: [{ type: 'point', data: data[percent / 5], pulse: false }],
    }),
    [data, percent],
  );
  const summary =
    (fn ? '圆盘内漏掉了 ' + count(fn) + ' 个像素' : '圆盘内的像素全部找到了') +
    (fp ? '，但有 ' + count(fp) + ' 个背景像素被认成了硬币。' : '，没有误检背景。');
  function select(n: number) {
    setLevel(n);
    setCompare(false);
  }
  return (
    <article className={s.lab}>
      <div className={s.controls}>
        <label>
          光照梯度 <strong>{percent}%</strong>
          <input
            type="range"
            min={0}
            max={90}
            step={5}
            value={percent}
            aria-valuetext={percent + '%'}
            onChange={(e) => select(+e.target.value)}
          />
        </label>
        <div>
          {[0, 60, 75, 80, 90].map((n) => (
            <button key={n} aria-pressed={percent === n} onClick={() => select(n)}>
              {n}%
            </button>
          ))}
        </div>
        <div>
          <button disabled={!level} onClick={() => setCompare(!compare)}>
            {compare ? '返回 ' + level + '%' : '对照均匀光'}
          </button>
          <button
            onClick={() => {
              select(80);
              setOptions(baseline);
            }}
          >
            恢复基准
          </button>
        </div>
      </div>
      <div className={s.frames}>
        <Frame
          mode={0}
          result={r}
          label="输入灰度图"
          alt={`中心为圆盘，最右侧亮度衰减 ${percent}%`}
        />
        <Frame
          mode={1}
          result={r}
          label="分割结果 · 白色为预测硬币"
          alt={`共预测 ${tp + fp} 个硬币像素`}
        />
        <Frame mode={2} result={r} label="误差叠加 · 虚线为真实边界" alt={summary} />
      </div>
      <div className={s.note} aria-live="polite">
        <strong>IoU {ratio(r)}</strong>
        <span>{summary}</span>
      </div>
      <div className={s.analysis}>
        <section>
          <h2>光照越不均，重合度怎么变？</h2>
          <p>纵轴为交并比 IoU（%） · 横轴为从左到右的亮度衰减</p>
          <LiveChart
            theme={theme}
            input={input}
            height={206}
            translateInput={false}
            label={`光照梯度与交并比，当前 ${percent}% 对应 ${ratio(r)}`}
          />
        </section>
        <section>
          <h2>
            逐像素核对 <small>共 {count(truth.length)} 个</small>
          </h2>
          <table>
            <tbody>
              {[
                ['正确识别硬币', tp, 'TP'],
                ['误检 · 背景算成硬币', fp, 'FP'],
                ['漏检 · 硬币算成背景', fn, 'FN'],
                ['正确识别背景', tn, 'TN'],
              ].map(([name, num, key]) => (
                <tr key={key} className={s[key]}>
                  <th>{name}</th>
                  <td>{key}</td>
                  <td>{count(Number(num))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>交集 ÷ 并集 = TP ÷ (TP + FP + FN)</p>
          <b>
            {count(tp)} ÷ {count(tp + fp + fn)} = {ratio(r)}
          </b>
        </section>
      </div>
      <div className={s.explain}>
        <h2>为什么会认错？</h2>
        <p>
          算法看不到轮廓。它给每个灰度分配属于各类的程度，再按这些隶属度反复调整中心。当前灰度高于约{' '}
          <b>{threshold.toFixed(2)}</b>{' '}
          的像素会被判为硬币。右侧变暗时，分界也可能降低，让左侧较亮的背景越过分界。误检扩大并集，漏检缩小交集，两者都会拉低
          IoU。
        </p>
      </div>
      <details>
        <summary>
          进阶实验{' '}
          <span>
            {moves.length} 次更新 · {move < tolerance ? '已收敛' : '达到上限'}
          </span>
        </summary>
        <div className={s.fields}>
          {fields.map(([key, label, values]) => (
            <label key={key}>
              {label}
              <select
                value={options[key]}
                onChange={(e) => setOptions({ ...options, [key]: +e.target.value })}
              >
                {values.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <p>
          最终中心 {r.centers.map((n) => n.toFixed(3)).join(' / ')}。最大位移从首轮的{' '}
          {moves[0].toFixed(4)} 变为末轮的 {move.toExponential(3)}，小于 10⁻⁷ 时停止。
        </p>
        <p>
          中心从 70 到 185
          等距初始化。排序后取最大相邻间隙的中点，并列取最左，等于分界归背景。多类合并是本实验的经验规则，FCM
          不保证这样能分出硬币。
        </p>
        <button onClick={() => setOptions(baseline)}>还原进阶参数</button>
      </details>
      <footer>
        模拟条件 · 圆盘灰度 190，背景 75，半径 52
        像素。光照线性衰减后叠加固定噪声。结果仅适用于这幅图、噪声场、初始化和当前参数，不能用来推断真实相机的失效阈值。
      </footer>
    </article>
  );
}
