import type { SharedNumericScale } from './axis';

export type PanelScales = {
  x?: SharedNumericScale | { domain: string[] };
  y: SharedNumericScale;
  groups?: ReadonlyMap<string, number>;
  sizeExtent?: [number, number];
};

/** Reserve the same plot extent along the shared value axis, including mixed vertical marks. */
export function panelPadding(panel?: PanelScales, horizontal = false) {
  if (!panel) return {};
  if (horizontal) return { paddingLeft: 132, paddingRight: 8 };
  return { paddingTop: panel.x ? 12 : 42, paddingBottom: 62 };
}

/** Use the global series order for colors, but keep absent groups out of local marks. */
export function panelColor(data: { group?: string }[], colors: string[], scales?: PanelScales) {
  const order = scales?.groups;
  if (!order) return { range: colors };
  const domain = [...new Set(data.map((row) => row.group!))];
  return { domain, range: domain.map((group) => colors[order.get(group)! % colors.length]) };
}
