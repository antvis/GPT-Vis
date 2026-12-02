const annotation =
  /\[([^[\]\r\n]+)\]\((metric_value|metric_name|dimension_value|(?:delta_value|ratio_value),\s*assessment=(?:positive|negative))\)/g;

export function seeconfInsightText(syntax: string): string {
  return syntax.replace(annotation, (_match, value: string, type: string) => {
    if (type.startsWith('delta_value,'))
      return `${type.endsWith('assessment=negative') ? '-' : '+'}${value}`;
    if (type.startsWith('ratio_value,'))
      return `${type.endsWith('assessment=negative') ? '↓' : '↑'}${value}`;
    return value;
  });
}

export function canRenderSeeconfInsight(syntax: string): boolean {
  const text = seeconfInsightText(syntax);
  return (
    text.trim().length > 0 &&
    !/[\r\n[\]<>`*]|__/.test(text) &&
    !/^(?:#{1,6}|>|[-+]|\d+\.)\s/.test(text)
  );
}
