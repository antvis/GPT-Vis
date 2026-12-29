# Concat

`concat` lays out complete chart configurations. Each child supplies its own data and legend. The layout wraps to fit the container, and the child scales are independent by default.

```json
{
  "type": "concat",
  "shareScales": ["value"],
  "charts": [
    { "type": "bar", "data": [{ "category": "East", "value": -10 }] },
    { "type": "bar", "data": [{ "category": "West", "value": 20 }] }
  ]
}
```

Use `shareScales: ["value"]` for comparable units across bar, column, line, and area charts. Categories or time scales remain independent. Concat also supports scatter and pie when scales are not shared.
