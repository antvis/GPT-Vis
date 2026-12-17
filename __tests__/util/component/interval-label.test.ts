import { Selection, stdlib } from '@antv/g2';
import { describe, expect, it } from 'vitest';
import { getLabels } from '../../../src/util/component/label';

const selection = new Selection([]);
const overlapHide = stdlib()['labelTransform.overlapHide'];

// Node has no canvas. Give G2 real display objects with explicit text bounds.
function interval(value: number, x: number, y: number, width = 32) {
  const mark = selection.createElement('rect');
  mark.attr({ x: x - 5, y: y - 5, width: 10, height: 10, fill: '#20395E' });
  const label = selection.createElement('g');
  label.attr({ datum: { value }, dependentElement: mark, text: value.toFixed(0) });
  const text = selection.createElement('rect');
  text.id = 'text';
  text.attr({ x: x - width / 2, y: y - 5, width, height: 10 });
  label.appendChild(text);
  return label;
}

type Labels = ReturnType<typeof interval>[];
type Transform = (labels: Labels) => Labels;

function layout(type: 'column' | 'bar' | 'waterfall') {
  const [spec] = getLabels(
    {},
    {
      type,
      text: type === 'waterfall' ? '__value__' : 'value',
      label: { format: '.0f' },
      grouped: type === 'column',
    },
  )!;
  const transforms = spec.transform as { type: (() => Transform) | 'overlapHide' }[];
  const steps = transforms.map(({ type }) =>
    type === 'overlapHide' ? (overlapHide({}) as Transform) : type(),
  );
  return (labels: Labels) => {
    steps.reduce((current, step) => step(current), labels);
    return labels.map((label) => label.style.visibility);
  };
}

describe('interval label collisions', () => {
  it('prioritizes both raw extrema even when formatted values tie', () => {
    const labels = [
      interval(10.1, 20, 10),
      interval(10.2, 40, 10),
      interval(-10.1, 20, 30),
      interval(-10.2, 40, 30),
    ];
    const original = labels.slice();
    expect(layout('column')(labels)).toEqual(['hidden', 'visible', 'hidden', 'visible']);
    expect(labels).toEqual(original);
    expect(labels[1].attr('x')).toBe(40);
    expect(labels[1].attr('y')).toBe(10);
    expect(labels[1].attr('stroke')).toBe('#20395E');
    expect(labels[1].attr('fill')).toBe('#FFFFFF');
  });

  it('uses the computed waterfall total, not the input value or cumulative endpoint', () => {
    const labels = [interval(5, 20, 10), interval(0, 38, 10), interval(-3, 70, 30)];
    labels[0].attr('datum', { value: 5, __value__: 5, __end__: 24 });
    labels[1].attr('datum', { isTotal: true, __value__: 18, __end__: 18 });
    labels[2].attr('datum', { value: -3, __value__: -3, __end__: 15 });
    expect(layout('waterfall')(labels)).toEqual(['hidden', 'visible', 'visible']);
  });

  it('rechecks both dimensions and restores hidden labels and their children after resize', () => {
    const run = layout('bar');
    const labels = [interval(4, 20, 10), interval(4, 20, 18), interval(4, 60, 18)];
    expect(run(labels)).toEqual(['visible', 'hidden', 'visible']);
    const text = labels[1].getElementById('text')!;
    expect(text.style.visibility).toBe('hidden');
    text.setAttribute('y', 25);
    labels[1].attr('dependentElement').attr('y', 25);
    expect(run(labels)).toEqual(['visible', 'visible', 'visible']);
    expect(text.style.visibility).toBe('visible');
  });

  it('keeps narrow labels and hides only those whose final text boxes intersect', () => {
    const run = layout('column');
    const labels = [interval(1, 20, 10, 8), interval(2, 35, 10, 8), interval(3, 50, 10, 8)];
    expect(run(labels)).toEqual(['visible', 'visible', 'visible']);
    const text = labels[1].getElementById('text')!;
    text.setAttribute('x', 19);
    text.setAttribute('width', 32);
    expect(run(labels)).toEqual(['visible', 'hidden', 'visible']);
  });
});
