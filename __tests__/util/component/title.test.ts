import { describe, expect, it } from 'vitest';
import { getGraphTitle } from '../../../src/util/component/title';

describe('getGraphTitle', () => {
  it('does not reserve title space without a title', () => {
    expect(getGraphTitle()).toEqual({ plugins: [], padding: 20 });
    expect(getGraphTitle('Revenue').padding).toEqual([46, 20, 20, 20]);
  });

  it('reserves both title canvas and graph space for large typography', () => {
    const { plugins, padding } = getGraphTitle('Revenue', 'FY 2026', {
      align: 'center',
      titleFontSize: 40,
      subtitleFontSize: 20,
      spacing: 20,
    });
    expect(plugins).toMatchObject([
      { type: 'title', title: 'Revenue', subtitle: 'FY 2026', align: 'center', size: 92 },
    ]);
    expect(padding).toEqual([116, 20, 20, 20]);
  });
});
