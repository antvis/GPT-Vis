import { getThemeObject } from '../theme/g2';
import { mergeTheme } from '../theme/merge';
import type { ThemeStyle, VisualizationOptions, VisualizationTheme } from '../types';
import { createArea, type AreaConfig } from '../vis/area';
import { createBar, type BarConfig } from '../vis/bar';
import { createColumn, type ColumnConfig } from '../vis/column';
import { createLine, type LineConfig } from '../vis/line';
import { createPie, type PieConfig } from '../vis/pie';
import { createScatter, type ScatterConfig } from '../vis/scatter';
import { getIntervalExtent, type SharedNumericScale } from './component/axis';
import type { PanelScales } from './component/panel';
import { resolveContainer } from './container';

type Chart = AreaConfig | BarConfig | ColumnConfig | LineConfig | PieConfig | ScatterConfig;
type Typed<T extends Chart> = T extends Chart ? T & { type: NonNullable<T['type']> } : never;
export type PanelChart = Typed<Chart>;

export interface PanelOptions {
  title?: string;
  subtitle?: string;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
}

export type PreparedPanels = PanelOptions & {
  type: 'concat' | 'facet';
  charts: PanelChart[];
  scales?: PanelScales;
};

export function panelBase(config: PanelOptions & Pick<PreparedPanels, 'type'>, allowed: string[]) {
  const { type, title, subtitle, theme, style } = config;
  const base = { type, title, subtitle, theme, style };
  checkTitles(config, '');
  for (const key of Object.keys(config))
    check(Object.hasOwn(base, key) || allowed.includes(key), key, `unsupported ${type} option`);
  return base;
}

export function check(condition: unknown, path: string, message: string): asserts condition {
  if (!condition) throw new Error(`${path}: ${message}`);
}

export function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function checkTitles(value: { title?: string; subtitle?: string }, path: string) {
  for (const key of ['title', 'subtitle'] as const) {
    check(
      value[key] === undefined || typeof value[key] === 'string',
      path + key,
      'expected a string',
    );
  }
}

export function checkRows(chart: PanelChart, path: string) {
  const { type, data } = chart;
  check(Array.isArray(data) && data.length, path + 'data', 'expected a nonempty array');
  checkTitles(chart, path);
  const series = type !== 'pie' && chart.data[0]?.group !== undefined;
  if ('annotations' in chart)
    check(Array.isArray(chart.annotations), path + 'annotations', 'expected an array');
  for (const key of ['group', 'stack'] as const) {
    if (!Object.hasOwn(chart, key)) continue;
    const flag = Reflect.get(chart, key);
    check(
      type === 'bar' || type === 'column' || (type === 'area' && key === 'stack'),
      path + key,
      `unsupported on ${type}`,
    );
    check(typeof flag === 'boolean', path + key, 'expected a boolean');
    if (flag) check(series, path + 'data[0].group', `required for ${key}`);
  }
  if (type === 'bar' || type === 'column')
    check(!(chart.group && chart.stack), path + 'stack', 'cannot combine group and stack');
  for (const [i, row] of data.entries()) {
    const p = `${path}data[${i}]`;
    check(row && typeof row === 'object' && !Array.isArray(row), p, 'expected a row object');
    if (type !== 'pie') {
      const group = Reflect.get(row, 'group');
      check(
        series ? text(group) : group === undefined,
        p + '.group',
        'supply a nonblank series on every row or omit it on all rows',
      );
    }
    if (type === 'scatter') {
      for (const key of ['x', 'y'])
        check(Number.isFinite(Reflect.get(row, key)), `${p}.${key}`, 'expected a finite number');
      const size = Reflect.get(row, 'size');
      if (size !== undefined)
        check(Number.isFinite(size) && size > 0, p + '.size', 'expected a positive finite number');
      continue;
    }
    const value = Reflect.get(row, 'value');
    check(Number.isFinite(value), p + '.value', 'expected a finite number');
    if (type === 'pie') check(value >= 0, p + '.value', 'expected a nonnegative number');
    if (type === 'line' || type === 'area') {
      const time = Reflect.get(row, 'time');
      check(
        (text(time) || Number.isFinite(time)) && typeof time === typeof chart.data[0].time,
        p + '.time',
        'use either nonblank strings or finite numbers throughout',
      );
    } else check(text(Reflect.get(row, 'category')), p + '.category', 'expected a nonblank string');
  }
  if (type === 'pie')
    check(
      chart.data.some((row) => row.value > 0),
      path + 'data',
      'pie needs a positive total',
    );
}

export function numeric(min: number, max: number, pad = 0): SharedNumericScale {
  const range = max - min;
  if (min === max) {
    const radius = min === 0 ? 1 : Math.abs(min) * 0.05 || Number.MIN_VALUE;
    min = Math.max(-Number.MAX_VALUE, min - radius);
    max = Math.min(Number.MAX_VALUE, max + radius);
  } else if (pad) {
    if (min < 0) min -= range * pad;
    if (max > 0) max += range * pad;
  }
  if (!Number.isFinite(max - min)) throw new Error('Shared numeric axis range is too large.');
  return { domain: [min, max], nice: false, tickCount: 5 };
}

// Stack within each panel first: equal category names in different panels never add up.
export function valueScale(charts: PanelChart[]): SharedNumericScale {
  let min = Infinity;
  let max = -Infinity;
  let pad = 0;
  for (const chart of charts) {
    if (chart.type === 'scatter' || chart.type === 'pie') {
      throw new Error(`shareScales: ${chart.type} has no value axis.`);
    }
    if (chart.type === 'line') {
      for (const { value } of chart.data) {
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
      continue;
    }
    const stacked = chart.stack && chart.data[0].group !== undefined;
    const [low, high] =
      chart.type === 'area'
        ? getIntervalExtent({
            type: 'column',
            stacked,
            data: chart.data.map(({ time, value }) => ({ category: String(time), value })),
          })
        : getIntervalExtent({ type: chart.type, data: chart.data, stacked });
    if (chart.type !== 'area' && chart.label !== false)
      pad = Math.max(pad, chart.type === 'bar' ? 0.16 : 0.14);
    min = Math.min(min, low);
    max = Math.max(max, high);
  }
  return numeric(min, max, pad);
}

type Child = { destroy(): void; fit(): unknown };
const PANEL_MIN_WIDTH = 300;
const PANEL_GAP = 12;

function mount(options: VisualizationOptions, chart: PanelChart, scales?: PanelScales) {
  function draw<T>(child: Child & { render(config: T): void }, config: T) {
    try {
      child.render({ ...config, title: undefined, subtitle: undefined });
      return child;
    } catch (error) {
      child.destroy();
      throw error;
    }
  }
  switch (chart.type) {
    case 'bar':
      return draw(createBar(options, scales), chart);
    case 'column':
      return draw(createColumn(options, scales), chart);
    case 'line':
      return draw(createLine(options, scales), chart);
    case 'area':
      return draw(createArea(options, scales), chart);
    case 'scatter':
      return draw<ScatterConfig>(createScatter(options, scales), chart);
    case 'pie':
      return draw(createPie(options, true), chart);
  }
}

function caption(
  doc: Document,
  parent: HTMLElement,
  style: ReturnType<typeof getThemeObject>['theme']['title'],
  title?: string,
  subtitle?: string,
) {
  if (!title && !subtitle) return;
  const header = doc.createElement('div');
  Object.assign(header.style, { padding: '8px 16px 0', overflowWrap: 'anywhere' });
  for (const key of ['title', 'subtitle'] as const) {
    const text = key === 'title' ? title : subtitle;
    if (!text) continue;
    const label = doc.createElement('div');
    Object.assign(label.style, {
      color: style?.[`${key}Fill`],
      fontSize: `${style?.[`${key}FontSize`] ?? 14}px`,
      fontFamily: style?.[`${key}FontFamily`] ?? 'sans-serif',
      fontWeight: style?.[`${key}FontWeight`],
      lineHeight: '1.35',
    });
    label.textContent = text;
    header.append(label);
  }
  parent.append(header);
  return header;
}

function facetLegend(
  doc: Document,
  groups: ReadonlyMap<string, number>,
  theme: ReturnType<typeof getThemeObject>['theme'],
) {
  const legend = doc.createElement('div');
  legend.className = 'gpt-vis-facet-legend';
  legend.setAttribute('role', 'list');
  const style = theme.legendCategory;
  const colors = theme.category10 as string[];
  const size = style?.itemMarkerSize ?? 10;
  Object.assign(legend.style, {
    display: 'flex',
    flexWrap: 'wrap',
    padding: '10px 16px 4px',
    gap: `${style?.rowPadding ?? 8}px ${style?.colPadding ?? 22}px`,
    background: theme.view?.viewFill,
    color: style?.itemLabelFill,
    fontFamily: style?.itemLabelFontFamily,
    fontSize: `${style?.itemLabelFontSize ?? 12}px`,
    fontWeight: style?.itemLabelFontWeight,
    lineHeight: '1.35',
  });
  for (const [name, index] of groups) {
    const item = doc.createElement('span');
    item.setAttribute('role', 'listitem');
    Object.assign(item.style, { display: 'flex', alignItems: 'center', gap: '8px', minWidth: '0' });
    const marker = doc.createElement('span');
    Object.assign(marker.style, {
      flex: `0 0 ${size}px`,
      height: `${size}px`,
      borderRadius: '50%',
      backgroundColor: colors[index % colors.length],
    });
    const label = doc.createElement('span');
    label.style.overflowWrap = 'anywhere';
    label.textContent = name;
    item.append(marker);
    item.append(label);
    legend.append(item);
  }
  return legend;
}

export function createPanelGrid(options: VisualizationOptions) {
  const container = resolveContainer(options.container);
  const doc = container.ownerDocument;
  let dispose: (() => void) | undefined;

  function render(config: PreparedPanels) {
    const theme = config.theme ?? options.theme;
    const appearance = getThemeObject(config.type, theme, config.style).theme;
    const root = doc.createElement('div');
    root.className = 'gpt-vis-composition';
    Object.assign(root.style, {
      width: '100%',
      maxWidth: options.width ? `${options.width}px` : '',
      minHeight: options.height ? `${options.height}px` : '',
      background: appearance.view?.viewFill,
    });
    const header = caption(doc, root, appearance.title, config.title, config.subtitle);
    const scales: PanelScales | undefined = config.scales;
    const groups = scales?.groups;
    const template = config.charts[0];
    const legend =
      groups && groups.size
        ? facetLegend(
            doc,
            groups,
            getThemeObject(
              template.type,
              template.theme ?? theme,
              mergeTheme(config.style, template.style),
            ).theme,
          )
        : undefined;
    if (legend) root.append(legend);
    const grid = doc.createElement('div');
    Object.assign(grid.style, {
      display: 'grid',
      gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${PANEL_MIN_WIDTH}px), 1fr))`,
      gap: `${PANEL_GAP}px`,
    });
    root.append(grid);
    const children = new Map<HTMLElement, Child>();
    const captions: HTMLElement[] = [];
    // Align plot heights across rows, allowing a narrow layout to grow vertically.
    const updateLayout = () => {
      const width = root.clientWidth || options.width || 640;
      const columns = Math.max(1, Math.floor((width + PANEL_GAP) / (PANEL_MIN_WIDTH + PANEL_GAP)));
      const rows = Math.ceil(config.charts.length / columns);
      if (config.type === 'facet') {
        // Use the fewest columns that preserve the row count (e.g. 2 + 2, not 3 + 1).
        const balancedColumns = Math.ceil(config.charts.length / rows);
        grid.style.gridTemplateColumns = `repeat(${balancedColumns}, minmax(0, 1fr))`;
      }
      const available =
        (options.height ?? 0) -
        (header?.offsetHeight ?? 0) -
        (legend?.offsetHeight ?? 0) -
        (rows - 1) * PANEL_GAP;
      const captionHeight = captions.reduce((h, el) => Math.max(h, el.offsetHeight || 0), 0);
      grid.style.setProperty(
        '--gpt-vis-panel-height',
        `${Math.max(232, Math.floor(available / rows) - captionHeight)}px`,
      );
    };
    const Observer = doc.defaultView?.ResizeObserver;
    const observer =
      Observer &&
      new Observer((entries) => {
        if (entries.some(({ target }) => target === root || target === header || target === legend))
          updateLayout();
        for (const { target } of entries) children.get(target as HTMLElement)?.fit();
      });
    const cleanup = () => {
      observer?.disconnect();
      for (const child of children.values()) child.destroy();
      children.clear();
      root.remove();
    };
    try {
      const mounts = config.charts.map((chart, index) => {
        const panel = doc.createElement('div');
        panel.className = 'gpt-vis-panel';
        panel.setAttribute('role', 'group');
        panel.setAttribute('aria-label', chart.title || `Panel ${index + 1}`);
        const instanceTheme = chart.theme ?? theme;
        const style = mergeTheme(config.style, chart.style);
        const childTheme = getThemeObject(chart.type, instanceTheme, style).theme;
        Object.assign(panel.style, {
          minWidth: '0',
          display: 'flex',
          flexDirection: 'column',
          background: childTheme.view?.viewFill,
        });
        const heading = caption(doc, panel, childTheme.title, chart.title, chart.subtitle);
        if (heading) captions.push(heading);
        const host = doc.createElement('div');
        Object.assign(host.style, {
          height: 'var(--gpt-vis-panel-height)',
          minWidth: '0',
          marginTop: 'auto',
        });
        panel.append(host);
        grid.append(panel);
        return { host, instanceTheme, chart: { ...chart, style } };
      });
      container.append(root);
      updateLayout();
      observer?.observe(root);
      if (header) observer?.observe(header);
      if (legend) observer?.observe(legend);
      for (const { host, instanceTheme, chart } of mounts) {
        children.set(
          host,
          mount({ container: host, theme: instanceTheme, locale: options.locale }, chart, scales),
        );
        observer?.observe(host);
      }
    } catch (error) {
      cleanup();
      throw error;
    }
    dispose?.();
    dispose = cleanup;
  }
  return {
    render,
    destroy() {
      dispose?.();
      dispose = undefined;
    },
  };
}
