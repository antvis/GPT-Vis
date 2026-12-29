# Facet

`facet` splits rows by the literal field named in `by`. Panels follow first appearance, share axis domains, and use a balanced grid when it fits without adding rows.

```json
{
  "type": "facet",
  "by": "region",
  "chart": { "type": "line" },
  "data": [
    { "region": "East", "time": "Jan", "value": 10 },
    { "region": "West", "time": "Jan", "value": 20 }
  ]
}
```

The chart template omits `title` and `data`. `group` controls series colors, independently of `by`, and all panels share one color legend. Scatter also accepts `includeOverall` to show the full sample first.
