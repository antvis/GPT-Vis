'use client';

import { useMemo, useState } from 'react';
import { LiveChart } from '../../../../app/components/LiveChart';
import s from './dashboard.module.css';
import type { Audit, Box, Kind, Scene, SceneAudit } from './model';
import { auditAll, auditScene, confidenceSweep, scenes } from './model';

const defaultConfidence = 50;
const defaultIou = 50;
const status: Record<Kind, { label: string; color: string; brief: string }> = {
  tp: { label: '正确检测', color: '#137d69', brief: '类别与位置均满足判定规则' },
  duplicate: { label: '重复检测', color: '#a15c16', brief: '同类目标已被更高分的预测匹配' },
  wrongClass: { label: '类别错误', color: '#a23b64', brief: '位置通过门槛，但类别不符' },
  localization: { label: '定位偏差', color: '#b34931', brief: '与真值有交集，但未通过匹配门槛' },
  background: { label: '背景误检', color: '#536a9b', brief: '不与任何真值框重叠' },
  filtered: { label: '低分过滤', color: '#718096', brief: '置信度低于当前门槛，不计入误检' },
};
const truthColor = '#0f5274';
const chartTheme = {
  id: 'detection-threshold-audit',
  label: '阈值审计',
  baseTheme: 'default' as const,
  tokens: {
    colorDefault: '#137d69',
    category10: ['#137d69', '#245c94', '#a15c16', '#a23b64', '#b34931', '#536a9b'],
    colorBackground: '#ffffff',
    colorText: '#243e51',
    colorStroke: '#d9e3e8',
  },
};
const percent = (x: number | null) => (x === null ? '—' : `${(x * 100).toFixed(1)}%`);
const signed = (x: number) => (x > 0 ? `+${x}` : `${x}`);
const pctDelta = (x: number | null, y: number | null) =>
  x === null || y === null ? '—' : `${x >= y ? '+' : ''}${((x - y) * 100).toFixed(1)} pp`;

function Frame({
  scene,
  audited,
  showFiltered,
  focused,
}: {
  scene: Scene;
  audited?: SceneAudit;
  showFiltered: boolean;
  focused?: string;
}) {
  const missed = new Set(audited?.missed.map((item) => item.id));
  function rectangle(box: Box) {
    return { x: box[0], y: box[1], width: box[2] - box[0], height: box[3] - box[1] };
  }
  return (
    <svg
      viewBox="0 0 100 74"
      role="img"
      aria-label={`${scene.title} ${audited ? '预测与真值叠加' : '真值框'}`}
      className={s.canvas}
    >
      <rect x="0" y="0" width="100" height="74" rx="1.4" fill="#eff4f6" />
      {Array.from({ length: 9 }, (_, i) => (
        <line
          key={`x${i}`}
          x1={(i + 1) * 10}
          x2={(i + 1) * 10}
          y1="0"
          y2="74"
          stroke="#dce5e9"
          strokeWidth="0.25"
        />
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <line
          key={`y${i}`}
          y1={(i + 1) * 10}
          y2={(i + 1) * 10}
          x1="0"
          x2="100"
          stroke="#dce5e9"
          strokeWidth="0.25"
        />
      ))}
      {scene.truth.map((item) => (
        <g key={item.id}>
          <rect
            {...rectangle(item.box)}
            fill="#d9e9ed"
            fillOpacity={audited ? 0.36 : 0.9}
            stroke={audited && missed.has(item.id) ? '#b34931' : truthColor}
            strokeWidth={audited ? 0.72 : 0.65}
            strokeDasharray={audited ? '1.5 1' : undefined}
          />
          <text
            x={item.box[0] + 0.8}
            y={item.box[1] + 3.8}
            fill={truthColor}
            fontSize="3.05"
            fontWeight="700"
          >
            {item.id} · {item.klass}
          </text>
          {audited && missed.has(item.id) && (
            <text x={item.box[0] + 0.8} y={item.box[3] - 1.8} fill="#a33824" fontSize="3">
              漏检
            </text>
          )}
        </g>
      ))}
      {audited?.predictions
        .filter((item) => showFiltered || item.kind !== 'filtered')
        .map(({ prediction, kind }, i) => {
          const active = focused === prediction.id;
          const { color } = status[kind];
          return (
            <g key={prediction.id}>
              <title>{`${prediction.id} · 类别 ${prediction.klass} · ${status[kind].label}`}</title>
              <rect
                {...rectangle(prediction.box)}
                fill="none"
                stroke={color}
                strokeWidth={active ? 1.45 : 0.85}
                strokeDasharray={kind === 'filtered' ? '1 1' : undefined}
                opacity={kind === 'filtered' && !active ? 0.6 : 1}
              />
              <text
                x={Math.min(prediction.box[0] + 0.5, 91)}
                y={Math.max(2.8, prediction.box[1] - 0.65 - (i % 2) * 2.9)}
                fontSize={active ? 3.8 : 3.0}
                fontWeight="800"
                fill={color}
                stroke="#eff4f6"
                strokeWidth=".5"
                paintOrder="stroke"
              >
                {prediction.id}
              </text>
              {active && (
                <circle
                  cx={prediction.box[2]}
                  cy={prediction.box[3]}
                  r="1.7"
                  fill={color}
                  stroke="white"
                  strokeWidth=".6"
                />
              )}
            </g>
          );
        })}
      {!scene.truth.length && !audited?.predictions.length && (
        <text x="50" y="38" textAnchor="middle" fill="#637783" fontSize="4">
          空背景
        </text>
      )}
      {audited && !audited.predictions.length && (
        <text x="50" y="38" textAnchor="middle" fill="#637783" fontSize="4">
          没有预测框
        </text>
      )}
      {/* The controls in the adjacent evaluation table provide keyboard interaction. */}
    </svg>
  );
}

function Totals({ current, baseline }: { current: Audit; baseline: Audit }) {
  const metrics = [
    {
      name: '正确检测 TP',
      id: 'tp',
      value: current.tp,
      delta: signed(current.tp - baseline.tp),
      caption: '与真值一对一匹配',
    },
    {
      name: '误检 FP',
      id: 'fp',
      value: current.fp,
      delta: signed(current.fp - baseline.fp),
      caption: '包含重复、错类等',
    },
    {
      name: '漏检 FN',
      id: 'fn',
      value: current.fn,
      delta: signed(current.fn - baseline.fn),
      caption: '仍未匹配的真值',
    },
    {
      name: '精确率',
      id: 'precision',
      value: percent(current.precision),
      delta: pctDelta(current.precision, baseline.precision),
      caption: 'TP / (TP + FP)',
    },
    {
      name: '召回率',
      id: 'recall',
      value: percent(current.recall),
      delta: pctDelta(current.recall, baseline.recall),
      caption: 'TP / 真值总数',
    },
  ];
  return (
    <dl className={s.metrics}>
      {metrics.map((item) => (
        <div className={s.metric} key={item.id}>
          <dt>{item.name}</dt>
          <dd data-metric={item.id}>{item.value}</dd>
          <span className={s.metricDelta}>较基准 {item.delta}</span>
          <small>{item.caption}</small>
        </div>
      ))}
    </dl>
  );
}

export default function DetectionThresholdDashboard() {
  const [confidence, setConfidence] = useState(defaultConfidence);
  const [overlap, setOverlap] = useState(defaultIou);
  const [sceneId, setSceneId] = useState('duplicate');
  const [focused, setFocused] = useState<string>();
  const [showFiltered, setShowFiltered] = useState(true);
  const current = useMemo(
    () => auditAll(scenes, confidence / 100, overlap / 100),
    [confidence, overlap],
  );
  const baseline = useMemo(() => auditAll(scenes, 0.5, 0.5), []);
  const scene = scenes.find((x) => x.id === sceneId) ?? scenes[0];
  const audited = useMemo(
    () => auditScene(scene, confidence / 100, overlap / 100),
    [scene, confidence, overlap],
  );
  const sweep = useMemo(() => confidenceSweep(scenes, overlap / 100), [overlap]);
  const chosen = audited.predictions.find((x) => x.prediction.id === focused);
  const trend = useMemo(
    () =>
      sweep.flatMap((row) => [
        ...(row.precision === null
          ? []
          : [
              {
                time: `${Math.round(row.threshold * 100)}%`,
                group: '精确率',
                value: Number((row.precision * 100).toFixed(2)),
              },
            ]),
        ...(row.recall === null
          ? []
          : [
              {
                time: `${Math.round(row.threshold * 100)}%`,
                group: '召回率',
                value: Number((row.recall * 100).toFixed(2)),
              },
            ]),
      ]),
    [sweep],
  );
  const bar = useMemo(
    () => [
      { category: '重复检测', value: current.duplicate },
      { category: '类别错误', value: current.wrongClass },
      { category: '定位偏差', value: current.localization },
      { category: '背景误检', value: current.background },
    ],
    [current],
  );
  const conclusion = `门槛 ${confidence}% / ${overlap}% 下，${current.truth} 个真值匹配了 ${current.tp} 个；保留 ${current.tp + current.fp} 个预测，其中 ${current.fp} 个不正确，${current.fn} 个真实目标未被找到。另有 ${current.filtered} 个低分预测被过滤，它们不是误检。`;
  function selectScene(id: string) {
    setSceneId(id);
    setFocused(undefined);
  }
  function reset() {
    setConfidence(defaultConfidence);
    setOverlap(defaultIou);
    setSceneId('duplicate');
    setFocused(undefined);
    setShowFiltered(true);
  }
  return (
    <article className={s.lab} data-detection-threshold-audit>
      <header className={s.hero}>
        <div className={s.eyebrow}>
          <span>视觉质量控制 / 可复现交互实验</span>
          <span className={s.badge}>固定合成数据 · 非模型测评</span>
        </div>
        <div className={s.heroGrid}>
          <div>
            <h2>
              别只看分数，
              <br />
              把每一个错误找出来。
            </h2>
            <p>同一批预测框，不改变模型；两个门槛就能改变正确检测、误检与漏检的账本。</p>
          </div>
          <div className={s.heroNumbers}>
            <strong>
              {current.truth}
              <small>真值框</small>
            </strong>
            <span className={s.divider} />
            <strong>
              {current.totalPredictions}
              <small>候选预测</small>
            </strong>
            <span className={s.divider} />
            <strong>
              5<small>模拟场景</small>
            </strong>
          </div>
        </div>
      </header>
      <section className={s.controlPanel} aria-labelledby="threshold-controls">
        <div className={s.sectionHead}>
          <div>
            <p className={s.kicker}>01 / 操作台</p>
            <h3 id="threshold-controls">改变判定规则</h3>
          </div>
          <button type="button" className={s.reset} onClick={reset}>
            恢复基准
          </button>
        </div>
        <div className={s.controls}>
          <div className={s.control}>
            <label htmlFor="detection-confidence">
              置信度门槛 <output htmlFor="detection-confidence">{confidence}%</output>
            </label>
            <input
              id="detection-confidence"
              type="range"
              min="0"
              max="100"
              step="5"
              value={confidence}
              onChange={(e) => setConfidence(+e.target.value)}
              aria-valuetext={`${confidence}%`}
            />
            <p>低于门槛的预测直接过滤，不计 FP。</p>
          </div>
          <div className={s.control}>
            <label htmlFor="detection-iou">
              IoU 匹配门槛 <output htmlFor="detection-iou">{overlap}%</output>
            </label>
            <input
              id="detection-iou"
              type="range"
              min="10"
              max="90"
              step="5"
              value={overlap}
              onChange={(e) => setOverlap(+e.target.value)}
              aria-valuetext={`${overlap}%`}
            />
            <p>同类预测与真值的交并比至少达到该值。</p>
          </div>
        </div>
        <div className={s.presets} aria-label="对照实验" role="group">
          <span>快速对照</span>
          <button
            type="button"
            onClick={() => {
              setConfidence(25);
              setOverlap(50);
            }}
            aria-pressed={confidence === 25 && overlap === 50}
          >
            找回低分框
          </button>
          <button
            type="button"
            onClick={() => {
              setConfidence(50);
              setOverlap(40);
            }}
            aria-pressed={confidence === 50 && overlap === 40}
          >
            放宽位置门槛
          </button>
          <button
            type="button"
            onClick={() => {
              setConfidence(80);
              setOverlap(50);
            }}
            aria-pressed={confidence === 80 && overlap === 50}
          >
            严格置信度
          </button>
        </div>
      </section>
      <Totals current={current} baseline={baseline} />
      <div role="status" aria-live="polite" className={s.summary}>
        <span className={s.signal}>现场读数</span>
        <p>{conclusion}</p>
      </div>
      <section className={s.charts} aria-label="阈值对比图表">
        <div className={s.panel}>
          <p className={s.kicker}>02 / 取舍曲线</p>
          <h3>置信度越高，代价是什么？</h3>
          <p className={s.sub}>
            固定 IoU {overlap}%，从 0% 到 100% 扫描 21 个置信度阈值；分母为零的精确率不绘制。
          </p>
          <LiveChart
            theme={chartTheme}
            input={{ type: 'line', data: trend, axisYTitle: '比例 (%)', axisXTitle: '置信度门槛' }}
            height={250}
            label="全部场景的精确率和召回率随置信度门槛变化"
            translateInput={false}
          />
          <p className={s.chartFoot}>
            当前门槛：{confidence}% · 精确率 {percent(current.precision)} · 召回率{' '}
            {percent(current.recall)}
          </p>
        </div>
        <div className={s.panel}>
          <p className={s.kicker}>03 / 错误构成</p>
          <h3>误检不等于重复框</h3>
          <p className={s.sub}>
            当前 {current.fp} 个 FP 分为四类；类别之间互斥，重复框已经计入 FP。
          </p>
          <LiveChart
            theme={chartTheme}
            input={{ type: 'column', data: bar, axisYTitle: '预测框数', label: true }}
            height={250}
            label="当前误检的互斥类别计数"
            translateInput={false}
          />
          <p className={s.chartFoot}>
            核对：{current.duplicate} + {current.wrongClass} + {current.localization} +{' '}
            {current.background} = <b>{current.fp} FP</b>
          </p>
        </div>
      </section>
      <section className={s.inspect} aria-labelledby="inspect-heading">
        <div className={s.sectionHead}>
          <div>
            <p className={s.kicker}>04 / 逐框追溯</p>
            <h3 id="inspect-heading">是哪一个框错了？</h3>
          </div>
          <label className={s.check}>
            <input
              type="checkbox"
              checked={showFiltered}
              onChange={(e) => setShowFiltered(e.target.checked)}
            />
            显示被过滤框
          </label>
        </div>
        <div className={s.sceneTabs} role="group" aria-label="选择模拟场景">
          {scenes.map((item) => (
            <button
              className={s.sceneButton}
              type="button"
              key={item.id}
              onClick={() => selectScene(item.id)}
              aria-pressed={item.id === sceneId}
            >
              {item.title}
            </button>
          ))}
        </div>
        <div className={s.sceneHead}>
          <div>
            <h4>{scene.title}</h4>
            <p>{scene.note}</p>
          </div>
          <span className={s.sceneTotals} data-scene-totals>
            {audited.tp} TP · {audited.fp} FP · {audited.fn} FN
          </span>
        </div>
        <div className={s.frames}>
          <figure>
            <figcaption>
              <span>真值 / Ground truth</span>
              <small>{scene.truth.length} 个目标</small>
            </figcaption>
            <Frame scene={scene} showFiltered={showFiltered} />
          </figure>
          <figure>
            <figcaption>
              <span>预测 / Prediction overlay</span>
              <small>
                {audited.tp + audited.fp} 保留 / {audited.filtered} 过滤
              </small>
            </figcaption>
            <Frame scene={scene} audited={audited} showFiltered={showFiltered} focused={focused} />
          </figure>
        </div>
        <div className={s.legend}>
          <span>
            <i className={s.truthSwatch} />
            真值（右图虚线）
          </span>
          {(
            ['tp', 'duplicate', 'wrongClass', 'localization', 'background', 'filtered'] as Kind[]
          ).map((kind) => (
            <span key={kind}>
              <i style={{ background: status[kind].color }} />
              {status[kind].label}
            </span>
          ))}
        </div>
        <div className={s.tableWrap}>
          <table>
            <caption>预测框审计记录 · 选择编号在右图突出显示</caption>
            <thead>
              <tr>
                <th>预测</th>
                <th>类别</th>
                <th>置信度</th>
                <th>相关真值</th>
                <th>IoU</th>
                <th>当前判定</th>
              </tr>
            </thead>
            <tbody>
              {audited.predictions.length ? (
                audited.predictions.map((item) => (
                  <tr key={item.prediction.id} data-selected={focused === item.prediction.id}>
                    <th>
                      <button
                        type="button"
                        className={s.focusBtn}
                        aria-pressed={focused === item.prediction.id}
                        onClick={() => {
                          setFocused(item.prediction.id);
                          if (item.kind === 'filtered') setShowFiltered(true);
                        }}
                      >
                        {item.prediction.id}
                      </button>
                    </th>
                    <td>{item.prediction.klass}</td>
                    <td>{Math.round(item.prediction.score * 100)}%</td>
                    <td>{item.partnerId ?? '—'}</td>
                    <td>{item.overlap.toFixed(3)}</td>
                    <td>
                      <span style={{ color: status[item.kind].color }}>
                        {status[item.kind].label}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6}>本场景没有预测框。</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className={s.selection} data-box-reason>
          {chosen
            ? `${chosen.prediction.id} · ${status[chosen.kind].label}：${status[chosen.kind].brief}。`
            : '点击预测编号，查看当前判定及其在图中的位置。'}{' '}
          {audited.missed.length
            ? `未匹配真值：${audited.missed.map((x) => x.id).join('、')}。`
            : '本场景没有漏检。'}
        </p>
      </section>
      <section className={s.method} aria-labelledby="method-heading">
        <p className={s.kicker}>05 / 读懂实验</p>
        <h3 id="method-heading">规则要先说清楚</h3>
        <div className={s.methodGrid}>
          <div>
            <h4>一对一匹配</h4>
            <p>
              场景内先按分数降序；同分按 ID 排序。同类且 IoU
              达标时与尚未匹配、重叠最大的真值配对。每个真值最多匹配一次。
            </p>
          </div>
          <div>
            <h4>四类误检</h4>
            <p>
              剩余保留预测依次区分：已匹配同类框（重复）、达标异类框（错类）、有交集但未达标（定位）、无交集（背景）。
            </p>
          </div>
          <div>
            <h4>不能得出什么</h4>
            <p>
              这是 5
              组固定人工构造的坐标场景，不是实际模型推理、mAP、临床数据或生产表现。分母为零显示
              “—”；不对真实性能做外推。
            </p>
          </div>
        </div>
        <footer>
          数据：11 个真值框、15 个模拟预测框。基准置信度与 IoU 均为
          50%。精确率/召回率先合计所有场景的 TP、FP、FN，再按公式计算。
        </footer>
      </section>
    </article>
  );
}
