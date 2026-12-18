import { getThemeObject } from '../theme/g2';
import { mergeTheme } from '../theme/merge';
import type { VisualizationOptions } from '../types';
import { renderPanels, type PanelContext } from '../util/component/panel';
import { resolveContainer } from '../util/container';
import { createArea } from '../vis/area';
import { createBar } from '../vis/bar';
import { createColumn } from '../vis/column';
import { createLine } from '../vis/line';
import { createPie } from '../vis/pie';
import { createScatter, type ScatterConfig } from '../vis/scatter';
import type { PanelChart, PreparedPanels } from './panel-config';

type Child = { destroy(): void; fit(): unknown };
const PANEL_MIN_WIDTH = 300;
const PANEL_MIN_HEIGHT = 232;
const PANEL_GAP = 12;

function mount(options: VisualizationOptions, chart: PanelChart, panel?: PanelContext) {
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
      return draw(createBar(options, panel), chart);
    case 'column':
      return draw(createColumn(options, panel), chart);
    case 'line':
      return draw(createLine(options, panel), chart);
    case 'area':
      return draw(createArea(options, panel), chart);
    case 'scatter':
      return draw<ScatterConfig>(createScatter(options, panel), chart);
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
    const { scales } = config;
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
    const panels: PanelContext[] = [];
    let alignAxes: (() => void) | undefined;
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
        `${Math.max(PANEL_MIN_HEIGHT, Math.floor(available / rows) - captionHeight)}px`,
      );
    };
    const Observer = doc.defaultView?.ResizeObserver;
    const observer =
      Observer &&
      new Observer((entries) => {
        if (entries.some(({ target }) => target === root || target === header || target === legend))
          updateLayout();
        alignAxes?.();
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
          minHeight: 'var(--gpt-vis-panel-min-height, 0px)',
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
        const panel: PanelContext | undefined = scales && {
          ...scales,
          orientation: chart.type === 'bar' ? 'horizontal' : 'vertical',
          layout: {},
        };
        if (panel) panels.push(panel);
        children.set(
          host,
          mount({ container: host, theme: instanceTheme, locale: options.locale }, chart, panel),
        );
        observer?.observe(host);
      }
      alignAxes = renderPanels(panels, (extra) => {
        grid.style.setProperty('--gpt-vis-panel-min-height', `${PANEL_MIN_HEIGHT + extra}px`);
      });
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
