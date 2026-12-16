import { describe, expect, it } from 'vitest';
import { isVisSyntax, parse, parseForRender } from '../../src/syntax/parser';
import { hasScatterCategories } from '../../src/vis/scatter/category';

describe('isVisSyntax', () => {
  it('should return true for valid vis syntax', () => {
    expect(isVisSyntax('vis pie')).toBe(true);
    expect(isVisSyntax('  vis pie')).toBe(true);
    expect(isVisSyntax('vis line')).toBe(true);
  });

  it('should return false for invalid syntax', () => {
    expect(isVisSyntax('data')).toBe(false);
    expect(isVisSyntax('type pie')).toBe(false);
    expect(isVisSyntax('')).toBe(false);
    expect(isVisSyntax('{ "type": "pie" }')).toBe(false);
  });

  it('should return false for non-string input', () => {
    expect(isVisSyntax(null)).toBe(false);
    expect(isVisSyntax(undefined)).toBe(false);
    expect(isVisSyntax(123)).toBe(false);
    expect(isVisSyntax({})).toBe(false);
  });
});

describe('scatter Syntax fragments', () => {
  const header = 'vis scatter\ndata\n';

  it('defers the incomplete trailing observation without changing the public parser', () => {
    const partial = `${header}  - x 1`;
    expect(parse(partial).data).toEqual([{ x: 1 }]);
    expect(parseForRender(partial).data).toEqual([]);
  });

  it.each([
    ['2', '-3.2e-4', -0.00032],
    ['"001"', '"2025"', '2025'],
  ])('keeps earlier points while streaming %s and %s', (first, second, complete) => {
    const ready = `${header}  - x 1\n    y ${first}\n`;
    const [firstPoint] = parse(ready).data as { x: number; y: number | string }[];
    const partial = `  - x -3e1\n    y ${second}`;
    for (let i = 0; i < partial.length; i++) {
      const data = parseForRender(ready + partial.slice(0, i)).data as {
        x: number;
        y: number | string;
      }[];
      expect(data[0]).toEqual(firstPoint);
      expect(() => hasScatterCategories(data)).not.toThrow();
    }
    expect(parseForRender(ready + partial).data).toHaveLength(2);
    expect(parseForRender(ready + partial).data).toContainEqual({ x: -30, y: complete });
  });

  it('does not remove completed invalid coordinates or earlier incomplete rows', () => {
    const cases = [
      [`${header}  - x nope\n    y 2`, 'row 1, axis x'],
      [`${header}  - x -\n    y 2\n`, 'row 1, axis x'],
      [`${header}  - x 1\n    y 2\n  - x 3\n    y true`, 'row 2, axis y'],
      [
        `${header}  - x 1\n    y 2\n  - x 3\n    y "001"`,
        'row 2, axis y mixes numbers and strings',
      ],
      [`${header}  - x 1\n  - x 2`, 'row 1, axis y'],
    ];
    for (const [syntax, message] of cases) {
      const data = parseForRender(syntax).data as { x: number; y: number | string }[];
      expect(() => hasScatterCategories(data)).toThrow(message);
    }
  });
});

describe('parse - basic functionality', () => {
  it('parses a top-level label format block without changing the boolean shorthand', () => {
    expect(parse('vis bar\nlabel\n  format "+.2f"\ntitle Growth')).toEqual({
      type: 'bar',
      label: { format: '+.2f' },
      title: 'Growth',
    });
    expect(parse('vis bar\nlabel false').label).toBe(false);
  });

  it('should parse chart type', () => {
    const result = parse('vis pie');
    expect(result.type).toBe('pie');
  });

  it('should parse chart type with extra spaces', () => {
    const result = parse('vis   pie');
    expect(result.type).toBe('pie');
  });

  it('should parse chart type with hyphen', () => {
    const result = parse('vis dual-axes');
    expect(result.type).toBe('dual-axes');
  });

  it('should return empty type for empty input', () => {
    const result = parse('');
    expect(result.type).toBe('');
  });

  it('should parse top-level key-value pairs with colon', () => {
    const result = parse(`
vis pie
innerRadius: 0.6
    `);
    expect(result.type).toBe('pie');
    expect(result.innerRadius).toBe(0.6);
  });

  it('should parse top-level key-value pairs without colon', () => {
    const result = parse(`
vis pie
innerRadius 0.6
    `);
    expect(result.type).toBe('pie');
    expect(result.innerRadius).toBe(0.6);
  });

  it('should parse top-level key-value pairs with equals sign', () => {
    const result = parse(`
vis pie
innerRadius = 0.6
    `);
    expect(result.type).toBe('pie');
    expect(result.innerRadius).toBe(0.6);
  });

  it('should parse boolean values', () => {
    const result = parse(`
vis bar
group true
stack false
    `);
    expect(result.group).toBe(true);
    expect(result.stack).toBe(false);
  });

  it('should parse string values', () => {
    const result = parse(`
vis pie
title Sales Report
    `);
    expect(result.title).toBe('Sales Report');
  });

  it('should parse key without value', () => {
    const result = parse(`
vis pie
title
    `);
    expect(result.title).toBe('');
  });
});

describe('parse - data arrays', () => {
  it('should parse simple data array', () => {
    const result = parse(`
vis pie
data
  - category Category1
    value 27
  - category Category2
    value 25
    `);

    expect(result.type).toBe('pie');
    expect(result.data).toEqual([
      { category: 'Category1', value: 27 },
      { category: 'Category2', value: 25 },
    ]);
  });

  it('should parse data array with multiple spaces', () => {
    const result = parse(`
vis pie
data
  -   category    Category1
      value    27
  -   category    Category2
      value    25
    `);

    expect(result.data).toEqual([
      { category: 'Category1', value: 27 },
      { category: 'Category2', value: 25 },
    ]);
  });

  it('should parse values containing spaces', () => {
    const result = parse(`
vis pie
data
  - category 1 月
    value 27
  - category 2 月
    value 25
    `);

    expect(result.data).toEqual([
      { category: '1 月', value: 27 },
      { category: '2 月', value: 25 },
    ]);

    const result2 = parse(`
vis dual-axes
categories
  - "一 月"
  - "二 月"
  - "三 月"
    `);

    expect(result2.categories).toEqual(['一 月', '二 月', '三 月']);
  });

  it('should handle data with Chinese characters', () => {
    const result = parse(`
vis pie
data
  - category 分类一
    value 27
  - category 分类二
    value 25
    `);

    expect(result.data).toEqual([
      { category: '分类一', value: 27 },
      { category: '分类二', value: 25 },
    ]);
  });

  it('should parse simple value arrays (flat arrays)', () => {
    const result = parse(`
vis histogram
data
  - 78
  - 88
  - 60
  - 100
    `);

    expect(result.data).toEqual([78, 88, 60, 100]);
  });

  it('should parse simple string arrays', () => {
    const result = parse(`
vis dual-axes
categories
  - 2018
  - 2019
  - 2020
    `);

    // Numeric-looking values are parsed as numbers
    expect(result.categories).toEqual([2018, 2019, 2020]);
  });

  it('should parse simple string arrays with non-numeric values', () => {
    const result = parse(`
vis dual-axes
categories
  - Q1
  - Q2
  - Q3
    `);

    expect(result.categories).toEqual(['Q1', 'Q2', 'Q3']);
  });

  it('should parse data with multiple properties', () => {
    const result = parse(`
vis line
data
  - time 2020
    value 100
    name Series1
  - time 2021
    value 200
    name Series2
    `);

    // Numeric-looking values are parsed as numbers
    expect(result.data).toEqual([
      { time: 2020, value: 100, name: 'Series1' },
      { time: 2021, value: 200, name: 'Series2' },
    ]);
  });

  it('should handle empty array item marker', () => {
    const result = parse(`
vis pie
data
  -
    category Cat1
    value 10
    `);

    expect(result.data).toEqual([{ category: 'Cat1', value: 10 }]);
  });
});

describe('parse - hierarchical data (children)', () => {
  it('should parse nested children arrays', () => {
    const result = parse(`
vis mind-map
data
  - name 项目计划
    children
      - name 研究阶段
        children
          - name 市场调研
          - name 技术可行性分析
      - name 开发阶段
    `);

    expect(result.data).toEqual([
      {
        name: '项目计划',
        children: [
          {
            name: '研究阶段',
            children: [{ name: '市场调研' }, { name: '技术可行性分析' }],
          },
          { name: '开发阶段' },
        ],
      },
    ]);
  });

  it('should parse treemap data with children', () => {
    const result = parse(`
vis treemap
data
  - name Root
    value 100
    children
      - name Child1
        value 40
      - name Child2
        value 60
    `);

    expect(result.data).toEqual([
      {
        name: 'Root',
        value: 100,
        children: [
          { name: 'Child1', value: 40 },
          { name: 'Child2', value: 60 },
        ],
      },
    ]);
  });
});

describe('parse - series arrays', () => {
  it('should parse series array', () => {
    const result = parse(`
vis dual-axes
series
  - type line
    encode xField
  - type bar
    encode yField
    `);

    expect(result.series).toEqual([
      { type: 'line', encode: 'xField' },
      { type: 'bar', encode: 'yField' },
    ]);
  });

  it('should parse series array with multiple properties', () => {
    const result = parse(`
vis dual-axes
series
  - type line
    name Sales
  - type bar
    name Revenue
    `);

    expect(result.series).toEqual([
      { type: 'line', name: 'Sales' },
      { type: 'bar', name: 'Revenue' },
    ]);
  });
});

describe('parse - style object', () => {
  it('should parse style section', () => {
    const result = parse(`
vis pie
style
  backgroundColor #333
    `);

    expect(result.style).toEqual({
      backgroundColor: '#333',
    });
  });

  it('should parse palette as array', () => {
    const result = parse(`
vis pie
style
  palette
    - #ff5a5f
    - #1fb6ff
    - #13ce66
    `);

    expect(result.style).toEqual({
      palette: ['#ff5a5f', '#1fb6ff', '#13ce66'],
    });
  });

  it('should parse style with multiple properties', () => {
    const result = parse(`
vis pie
style
  backgroundColor #333
  palette
    - #ff5a5f
    - #1fb6ff
    - #13ce66
  lineWidth 2
    `);

    expect(result.style).toEqual({
      backgroundColor: '#333',
      palette: ['#ff5a5f', '#1fb6ff', '#13ce66'],
      lineWidth: 2,
    });
  });

  it('should parse style with colon separator', () => {
    const result = parse(`
vis pie
style
  backgroundColor: #333
  lineWidth: 2
    `);

    expect(result.style).toEqual({
      backgroundColor: '#333',
      lineWidth: 2,
    });
  });

  it('should parse style with numeric array values', () => {
    const result = parse(`
vis line
style
  margin
    - 10
    - 20
    - 10
    - 20
    `);

    expect(result.style).toEqual({
      margin: [10, 20, 10, 20],
    });
  });
});

describe('parse - error tolerance', () => {
  it('should handle multiple consecutive spaces', () => {
    const result = parse(`
vis      pie
data
  -   category      Category1
      value      27
    `);

    expect(result.type).toBe('pie');
    expect(result.data).toEqual([{ category: 'Category1', value: 27 }]);
  });

  it('should handle tabs mixed with spaces', () => {
    const result = parse(`
vis pie
data
	- category Category1
	  value 27
    `);

    expect(result.type).toBe('pie');
    expect(result.data).toEqual([{ category: 'Category1', value: 27 }]);
  });

  it('should handle empty lines between sections', () => {
    const result = parse(`
vis pie

data
  - category Cat1
    value 10

  - category Cat2
    value 20

innerRadius 0.5
    `);

    expect(result.type).toBe('pie');
    expect(result.data).toEqual([
      { category: 'Cat1', value: 10 },
      { category: 'Cat2', value: 20 },
    ]);
    expect(result.innerRadius).toBe(0.5);
  });

  it('should handle trailing whitespace', () => {
    const result = parse(`
vis pie
data
  - category Cat1
    value 10
    `);

    expect(result.type).toBe('pie');
    expect(result.data).toEqual([{ category: 'Cat1', value: 10 }]);
  });

  it('should handle leading whitespace in entire input', () => {
    const result = parse(`

vis pie
data
  - category Cat1
    value 10
    `);

    expect(result.type).toBe('pie');
  });

  it('should handle mixed colon and space formats', () => {
    const result = parse(`
vis pie
innerRadius: 0.6
title My Chart
theme: academy
    `);

    expect(result.innerRadius).toBe(0.6);
    expect(result.title).toBe('My Chart');
    expect(result.theme).toBe('academy');
  });
});

describe('parse - theme configuration', () => {
  it('should parse theme setting', () => {
    const result = parse(`
vis pie
data
  - category Cat1
    value 10
theme academy
    `);

    expect(result.theme).toBe('academy');
  });

  it('should parse dark theme', () => {
    const result = parse(`
vis bar
theme dark
    `);

    expect(result.theme).toBe('dark');
  });
});

describe('parse - edge cases for values', () => {
  it('should parse negative numbers', () => {
    const result = parse(`
vis line
data
  - value -10
  - value -20.5
    `);
    expect(result.data).toEqual([{ value: -10 }, { value: -20.5 }]);
  });

  it('should parse float numbers', () => {
    const result = parse(`
vis line
data
  - value 3.14
  - value 0.001
    `);
    expect(result.data).toEqual([{ value: 3.14 }, { value: 0.001 }]);
  });

  it('should parse scientific notation', () => {
    const result = parse(`
vis line
data
  - value 1e5
  - value 2.5e-3
    `);
    expect(result.data).toEqual([{ value: 100000 }, { value: 0.0025 }]);
  });

  it('should not parse NaN as number', () => {
    const result = parse(`
vis line
data
  - value NaN
    `);
    // NaN is not a valid number, should remain as string
    expect(result.data).toEqual([{ value: 'NaN' }]);
  });

  it('should parse Infinity as number', () => {
    const result = parse(`
vis line
data
  - value Infinity
    `);
    // Number('Infinity') returns Infinity which passes the !isNaN check
    expect(result.data).toEqual([{ value: Infinity }]);
  });
});

describe('parse - quoted string values', () => {
  it('decodes explicit line breaks in quoted text without changing bare strings', () => {
    const result = parse(String.raw`vis bar
title "First line\nSecond line"
subtitle Literal\ntext
data
  - category 'North\nAmerica'
    value 1
  - category "Literal \\n text"
    value 2`);
    expect(result).toEqual({
      type: 'bar',
      title: 'First line\nSecond line',
      subtitle: String.raw`Literal\ntext`,
      data: [
        { category: 'North\nAmerica', value: 1 },
        { category: String.raw`Literal \n text`, value: 2 },
      ],
    });
  });

  it('should parse double-quoted simple array items with spaces', () => {
    const result = parse(`
vis dual-axes
categories
  - "一 月"
  - "二 月"
  - "三 月"
    `);
    expect(result.categories).toEqual(['一 月', '二 月', '三 月']);
  });

  it('should parse single-quoted simple array items with spaces', () => {
    const result = parse(`
vis dual-axes
categories
  - '一 月'
  - '二 月'
  - '三 月'
    `);
    expect(result.categories).toEqual(['一 月', '二 月', '三 月']);
  });

  it('should parse double-quoted English values with spaces', () => {
    const result = parse(`
vis bar
categories
  - "North America"
  - "South America"
  - "Southeast Asia"
    `);
    expect(result.categories).toEqual(['North America', 'South America', 'Southeast Asia']);
  });

  it('should not require quotes for values without spaces', () => {
    const result = parse(`
vis bar
categories
  - 一月
  - 二月
  - 三月
    `);
    expect(result.categories).toEqual(['一月', '二月', '三月']);
  });

  it('should parse quoted value in key-value pair', () => {
    const result = parse(`
vis pie
data
  - category "Category One"
    value 42
  - category "Category Two"
    value 58
    `);
    expect(result.data).toEqual([
      { category: 'Category One', value: 42 },
      { category: 'Category Two', value: 58 },
    ]);
  });

  it('should prevent quoted numeric string from being coerced to number', () => {
    const result = parse(`
vis pie
data
  - category "42"
    value 1
    `);
    expect(result.data).toEqual([{ category: '42', value: 1 }]);
  });
});

describe('parse - Unicode key names', () => {
  it('should support Chinese characters in key names', () => {
    const result = parse(`
vis pie
data
  - 分类 分类一
    数值 27
  - 分类 分类二
    数值 25
    `);
    expect(result.data).toEqual([
      { 分类: '分类一', 数值: 27 },
      { 分类: '分类二', 数值: 25 },
    ]);
  });

  it('should support Japanese characters in key names', () => {
    const result = parse(`
vis pie
data
  - カテゴリ 売上
    値 100
    `);
    expect(result.data).toEqual([{ カテゴリ: '売上', 値: 100 }]);
  });

  it('should support Korean characters in key names', () => {
    const result = parse(`
vis pie
data
  - 카테고리 판매
    값 50
    `);
    expect(result.data).toEqual([{ 카테고리: '판매', 값: 50 }]);
  });

  it('should support special characters in key names (parentheses, percent)', () => {
    const result = parse(`
vis line
data
  - time 2020
    增长率(%) 15.5
    产量(吨) 100
    `);
    expect(result.data).toEqual([{ time: 2020, '增长率(%)': 15.5, '产量(吨)': 100 }]);
  });

  it('should support mixed Chinese and English key names', () => {
    const result = parse(`
vis bar
data
  - category A
    销售额 1000
    profit 利润
    `);
    expect(result.data).toEqual([{ category: 'A', 销售额: 1000, profit: '利润' }]);
  });
});

describe('parse - empty and boundary sections', () => {
  it('should handle empty data section', () => {
    const result = parse(`
vis pie
data
    `);
    expect(result.data).toBeUndefined();
  });

  it('should handle empty style section', () => {
    const result = parse(`
vis pie
style
    `);
    expect(result.style).toEqual({});
  });

  it('should handle style with empty value', () => {
    const result = parse(`
vis pie
style
  backgroundColor
    `);
    expect(result.style).toEqual({ backgroundColor: '' });
  });

  it('should handle data section followed immediately by another section', () => {
    const result = parse(`
vis pie
data
style
  backgroundColor #333
    `);
    expect(result.data).toBeUndefined();
    expect(result.style).toEqual({ backgroundColor: '#333' });
  });

  it('should handle empty array item with no properties', () => {
    const result = parse(`
vis pie
data
  -
    `);
    expect(result.data).toEqual([{}]);
  });

  it('should handle multiple empty array items', () => {
    const result = parse(`
vis pie
data
  -
  -
    `);
    expect(result.data).toEqual([{}, {}]);
  });
});

describe('parse - duplicate keys', () => {
  it('should override duplicate top-level keys', () => {
    const result = parse(`
vis pie
title First
title Second
    `);
    expect(result.title).toBe('Second');
  });

  it('should override duplicate keys in data item', () => {
    const result = parse(`
vis pie
data
  - category A
    category B
    value 10
    `);
    expect(result.data).toEqual([{ category: 'B', value: 10 }]);
  });

  it('should override duplicate keys in style', () => {
    const result = parse(`
vis pie
style
  color red
  color blue
    `);
    expect(result.style).toEqual({ color: 'blue' });
  });
});

describe('parse - unknown sections', () => {
  it('should treat unknown single-word as top-level key with empty value', () => {
    const result = parse(`
vis pie
unknownKey
    `);
    // Unknown keys at indent 0 are parsed as key-value pairs
    expect(result.unknownKey).toBe('');
  });

  it('should ignore indented content under unknown section', () => {
    const result = parse(`
vis pie
unknownSection
  key value
    `);
    // unknownSection is not in ARRAY_SECTIONS or OBJECT_SECTIONS
    // So it's treated as a top-level key with empty value
    // The indented "key value" is ignored since it's not under a known section
    expect(result.unknownSection).toBe('');
    expect(result.key).toBeUndefined();
  });
});

describe('parse - deep nesting', () => {
  it('should parse 4+ levels of nested children', () => {
    const result = parse(`
vis mind-map
data
  - name L1
    children
      - name L2
        children
          - name L3
            children
              - name L4
                children
                  - name L5
    `);
    expect(result.data).toEqual([
      {
        name: 'L1',
        children: [
          {
            name: 'L2',
            children: [
              {
                name: 'L3',
                children: [
                  {
                    name: 'L4',
                    children: [{ name: 'L5' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    ]);
  });

  it('should parse multiple children at different levels', () => {
    const result = parse(`
vis treemap
data
  - name Root
    children
      - name Child1
        children
          - name Grandchild1
          - name Grandchild2
      - name Child2
        children
          - name Grandchild3
    `);
    expect(result.data).toEqual([
      {
        name: 'Root',
        children: [
          {
            name: 'Child1',
            children: [{ name: 'Grandchild1' }, { name: 'Grandchild2' }],
          },
          {
            name: 'Child2',
            children: [{ name: 'Grandchild3' }],
          },
        ],
      },
    ]);
  });
});

describe('parse - complete examples', () => {
  it('should parse complete pie chart config', () => {
    const result = parse(`
vis pie
data
  - category 分类一
    value 27
  - category 分类二
    value 25
  - category 分类三
    value 18
  - category 分类四
    value 15
  - category 分类五
    value 10
innerRadius 0.6
title 销售分布
theme academy
style
  backgroundColor #333
  palette
    - #ff5a5f
    - #1fb6ff
    - #13ce66
    - #ffce00
    - #ff6b6b
    `);

    expect(result.type).toBe('pie');
    expect(result.data).toHaveLength(5);
    expect(result.innerRadius).toBe(0.6);
    expect(result.title).toBe('销售分布');
    expect(result.theme).toBe('academy');
    expect(result.style).toEqual({
      backgroundColor: '#333',
      palette: ['#ff5a5f', '#1fb6ff', '#13ce66', '#ffce00', '#ff6b6b'],
    });
  });

  it('should parse complete line chart config', () => {
    const result = parse(`
vis line
data
  - time 2020
    value 100
  - time 2021
    value 150
  - time 2022
    value 200
title 年度趋势
    `);

    expect(result.type).toBe('line');
    // Numeric-looking values are parsed as numbers
    expect(result.data).toEqual([
      { time: 2020, value: 100 },
      { time: 2021, value: 150 },
      { time: 2022, value: 200 },
    ]);
    expect(result.title).toBe('年度趋势');
  });

  it('should parse complete table chart config with Unicode keys', () => {
    const result = parse(`
vis table
data
  - 类别 火锅
    营收额占比(%) 22
  - 类别 自助餐
    营收额占比(%) 12
  - 类别 小吃快餐
    营收额占比(%) 8
title 餐饮业营收额数据表
    `);

    expect(result.type).toBe('table');
    expect(result.data).toEqual([
      { 类别: '火锅', '营收额占比(%)': 22 },
      { 类别: '自助餐', '营收额占比(%)': 12 },
      { 类别: '小吃快餐', '营收额占比(%)': 8 },
    ]);
    expect(result.title).toBe('餐饮业营收额数据表');
  });
});

describe('parse - error tolerance', () => {
  it('should handle trailing whitespace', () => {
    const result = parse(
      ['', 'vis pie   ', 'data   ', '  - category Cat1   ', '    value 10   ', '    '].join('\n'),
    );

    expect(result.type).toBe('pie');
    expect(result.data).toEqual([{ category: 'Cat1', value: 10 }]);
  });

  it('should handle leading whitespace in entire input', () => {
    const result = parse('\n    \nvis pie\ndata\n  - category Cat1\n    value 10\n    ');

    expect(result.type).toBe('pie');
  });
});

describe('parse - heat-map chart', () => {
  it('should parse basic heat-map chart', () => {
    const result = parse(`
vis heat-map
data
  - longitude 116.3974
    latitude 39.9087
    value 5
  - longitude 121.4737
    latitude 31.2304
    value 3
    `);

    expect(result.type).toBe('heat-map');
    expect(result.data).toEqual([
      { longitude: 116.3974, latitude: 39.9087, value: 5 },
      { longitude: 121.4737, latitude: 31.2304, value: 3 },
    ]);
  });

  it('should parse heat-map chart with tourist data', () => {
    const result = parse(`
vis heat-map
data
  - longitude 121.474856
    latitude 31.249162
    value 800
  - longitude 121.449895
    latitude 31.228609
    value 500
  - longitude 121.449486
    latitude 31.222042
    value 900
    `);

    expect(result.type).toBe('heat-map');
    expect(result.data).toEqual([
      { longitude: 121.474856, latitude: 31.249162, value: 800 },
      { longitude: 121.449895, latitude: 31.228609, value: 500 },
      { longitude: 121.449486, latitude: 31.222042, value: 900 },
    ]);
  });

  it('should parse heat-map chart with intensity data', () => {
    const result = parse(`
vis heat-map
data
  - longitude 121.449895
    latitude 31.228609
    value 500
  - longitude 121.449486
    latitude 31.222042
    value 900
  - longitude 121.431826
    latitude 31.204638
    value 400
  - longitude 121.448453
    latitude 31.222341
    value 300
    `);

    expect(result.type).toBe('heat-map');
    expect(result.data).toHaveLength(4);
  });
});

describe('parse - pin-map chart', () => {
  it('should parse basic pin-map chart', () => {
    const result = parse(`
vis pin-map
data
  - longitude 120.153576
    latitude 30.287459
    label 杭州
  - longitude 121.4737
    latitude 31.2304
    label 上海
    `);

    expect(result.type).toBe('pin-map');
    expect(result.data).toEqual([
      { longitude: 120.153576, latitude: 30.287459, label: '杭州' },
      { longitude: 121.4737, latitude: 31.2304, label: '上海' },
    ]);
  });

  it('should parse pin-map chart with population data', () => {
    const result = parse(`
vis pin-map
data
  - longitude 121.549792
    latitude 29.868388
    label 宁波人口：51万
  - longitude 121.4737
    latitude 31.2304
    label 上海人口：151万
  - longitude 120.672111
    latitude 28.000575
    label 温州人口：67万
    `);

    expect(result.type).toBe('pin-map');
    expect(result.data).toEqual([
      { longitude: 121.549792, latitude: 29.868388, label: '宁波人口：51万' },
      { longitude: 121.4737, latitude: 31.2304, label: '上海人口：151万' },
      { longitude: 120.672111, latitude: 28.000575, label: '温州人口：67万' },
    ]);
  });

  it('should parse pin-map chart with scenic spots', () => {
    const result = parse(`
vis pin-map
data
  - label 杨梅岭
    longitude 120.118362
    latitude 30.217175
  - label 理安寺
    longitude 120.112958
    latitude 30.207319
  - label 九溪烟树
    longitude 120.11335
    latitude 30.202395
    `);

    expect(result.type).toBe('pin-map');
    expect(result.data).toEqual([
      { label: '杨梅岭', longitude: 120.118362, latitude: 30.217175 },
      { label: '理安寺', longitude: 120.112958, latitude: 30.207319 },
      { label: '九溪烟树', longitude: 120.11335, latitude: 30.202395 },
    ]);
  });
});
