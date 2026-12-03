export const getColorLegend = (visible: boolean): false | { color: Record<string, never> } =>
  visible ? { color: {} } : false;
