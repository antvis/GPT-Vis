import type { AnnotationResult } from './registry';

export interface AnnotationGroup<A extends { type: string }, C> {
  annotations: A[];
  draw: (annotations: A[], context: C) => AnnotationResult;
}

/** Group adjacent configurations, retaining their preparation or drawing callback. */
export function mergeAnnotations<E extends { annotation: { type: string } }>(entries: E[]) {
  type Group = Omit<E, 'annotation'> & { annotations: E['annotation'][] };
  const groups: Group[] = [];
  const shared = new Map<string, Group>();
  for (const { annotation, ...operation } of entries) {
    const existing = shared.get(annotation.type);
    if (existing) {
      existing.annotations.push(annotation);
      continue;
    }
    const previous = groups.at(-1);
    if (previous?.annotations[0].type === annotation.type) {
      previous.annotations.push(annotation);
      continue;
    }
    const group = { ...operation, annotations: [annotation] };
    groups.push(group);
    // Native appearance changes share a pass even when reference marks separate their configs.
    if (['highlight', 'thresholdHighlight', 'pareto', 'sideColumns'].includes(annotation.type))
      shared.set(annotation.type, group);
  }
  return groups;
}

/** Reused primitives retain their native marks, update hooks and resource cleanup. */
export function mergeResults(results: AnnotationResult[]): AnnotationResult {
  const updates = results.flatMap(({ update }) => (update ? [update] : []));
  const cleanups = results.flatMap(({ cleanup }) => (cleanup ? [cleanup] : []));
  return {
    marks: results.flatMap(({ marks }) => marks ?? []),
    scaleExtents: results.flatMap(({ scaleExtents }) => scaleExtents ?? []),
    update: updates.length ? () => updates.forEach((update) => update()) : undefined,
    cleanup: cleanups.length ? () => cleanups.forEach((cleanup) => cleanup()) : undefined,
  };
}
