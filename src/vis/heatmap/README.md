# Heatmap

Use `heatmap` for a matrix of precomputed values, such as anomaly scores, contributions, or correlations.

```ts
import { GPTVis } from '@antv/gpt-vis';

const chart = new GPTVis({ container: '#chart' });
chart.render({
  type: 'heatmap',
  data: [
    { row: 'East', column: 'Online', value: -3.5, label: '−112 orders\nz −3.5' },
    { row: 'East', column: 'Retail', value: 0 },
    { row: 'South', column: 'Online', value: 1.8, label: '+37 orders\nz +1.8' },
    { row: 'South', column: 'Retail', value: null },
  ],
  annotations: [
    { type: 'highlight', data: { row: 'East', column: 'Online' }, style: { stroke: '#cf9100' } },
  ],
});
```

- Pass one record per `(row, column)` pair in the desired category order. Columns run left to right, rows top to bottom, in order of first appearance.
- `value` determines color. Mixed signs use a symmetric color range around zero. A single sign uses its corresponding side of the scale. The chart does not aggregate or infer values.
- Omit missing pairs or use `value: null` to keep the row and column without painting the cell. A numeric `0` is a real cell.
- `data[].label` supplies optional cell text without changing the underlying value. Use `\n` for an explicit line break in a JavaScript or JSON string, or in a quoted string in `vis` syntax. Otherwise the cell shows the formatted number; use top-level `label: { format: '.2f' }` to format it or `label: false` to hide cell text. The entire label is hidden if it does not fit in the cell. The tooltip shows the row, column, and raw value, never `data[].label`.
- The color legend sits above the matrix on the right. Its ribbon aligns with the matrix edge when the legend labels have room. Drag its handles to filter the visible value range without moving or recoloring cells. Hover a cell to locate its value on the scale, or move along the scale to highlight cells at a nearby observed value without changing the filter.
- Use `highlight` with `{ row, column }` or an array of selectors to outline cells. The default outline uses the theme's annotation text color and does not change the color scale or dim unselected cells. Customize it with `style.stroke` and `style.lineWidth`.
- `first`, `last`, `topN`, and `bottomN` place their annotation text in the cell's upper-left corner without replacing the centered value. If the text does not fit, only the outline remains. The chart also supports `thresholdHighlight`, `rangeInside`, `rangeOutside`, `outlier`, and `contribution`; calculations use the cell `value` and skip missing cells.

Use `npx shadcn@latest add @gpt-vis/heatmap` to install the typed React component.
