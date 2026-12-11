import type { G2AnnotationContext, MarkOptions } from './runtime';

/** Opt-in numeric extents; drawing coordinates alone never affect the source scale. */
export type AxisExtent = { axis: 'x' | 'y'; bounds: [number, number] };

/** For a shared numeric axis that encodes source values directly, not stacked totals. */
export function extendSourceScales<T extends object>(
  marks: MarkOptions[],
  mapping: G2AnnotationContext<T>['mapping'],
  extents: AxisExtent[],
) {
  for (const axis of ['x', 'y'] as const) {
    const additions = extents.filter((extent) => extent.axis === axis);
    if (!additions.length) continue;

    let min = Infinity;
    let max = -Infinity;
    const include = (value: unknown) => {
      if (typeof value !== 'number' || !Number.isFinite(value)) return;
      min = Math.min(min, value);
      max = Math.max(max, value);
    };
    for (const row of mapping.data) include(row[mapping[axis]]);
    for (const mark of marks) {
      const scale = mark.scale?.[axis];
      for (const value of scale?.domain ?? []) include(value);
      include(scale?.domainMin);
      include(scale?.domainMax);
      if (scale?.zero) include(0);
    }
    for (const { bounds } of additions) bounds.forEach(include);
    if (min > max) continue;

    // Apply to all source marks that encode the shared axis, never to the annotation marks.
    for (const mark of marks) {
      if (mark.encode?.[axis] === undefined) continue;
      mark.scale = {
        ...mark.scale,
        [axis]: { ...mark.scale?.[axis], domain: [min, max], domainMin: min, domainMax: max },
      };
    }
  }
}
