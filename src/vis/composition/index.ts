import { getThemeObject } from '../../theme/g2';
import { mergeTheme } from '../../theme/merge';
import type { VisualizationOptions } from '../../types';
import type { PanelScales } from '../../util/component/panel';
import { resolveContainer } from '../../util/container';
import { createArea } from '../area';
import { createBar } from '../bar';
import { createColumn } from '../column';
import { createLine } from '../line';
import { createPie } from '../pie';
import { createScatter, type ScatterConfig } from '../scatter';
import type { prepareComposition } from './prepare';
import type { PanelChart } from './types';

export { prepareComposition } from './prepare';
export type { ConcatConfig, FacetConfig } from './types';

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

export function Composition(options: VisualizationOptions) {
  const container = resolveContainer(options.container);
  const doc = container.ownerDocument;
  let dispose: (() => void) | undefined;

  function render(config: ReturnType<typeof prepareComposition>) {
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
    const updateHeight = () => {
      const width = root.clientWidth || options.width || 640;
      const columns = Math.max(1, Math.floor((width + PANEL_GAP) / (PANEL_MIN_WIDTH + PANEL_GAP)));
      const rows = Math.ceil(config.charts.length / columns);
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
          updateHeight();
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
      updateHeight();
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
