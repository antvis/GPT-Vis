import { describe, expect, it } from 'vitest';
import { getThemeObject } from '../../src/theme/g6';

const base = { id: 'test', label: 'Test' } as const;

describe('G6 theme mapping', () => {
  it('separates native element types from paint and protects chart-owned fields', () => {
    const appearance = getThemeObject('network-graph', base, {
      node: {
        type: 'diamond',
        fill: '#6d8cff',
        lineWidth: 3,
        cursor: 'crosshair',
        labelText: 'ignored',
        size: 100,
      },
    });
    expect(appearance.node).toEqual({ type: 'diamond', style: { fill: '#6d8cff', lineWidth: 3 } });
    expect(
      getThemeObject('network-graph', base, { node: { type: 'html' } }).node.type,
    ).toBeUndefined();
    expect(
      getThemeObject('mindmap', base, { node: { type: 'diamond' } }).node.type,
    ).toBeUndefined();
    expect(
      getThemeObject('network-graph', base, { edge: { type: 'cubic-horizontal' } }).edge.type,
    ).toBeUndefined();
  });
});
