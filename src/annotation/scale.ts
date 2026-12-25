import type { G2AnnotationContext, MarkOptions } from './runtime';

/** Opt-in numeric extents; drawing coordinates alone never affect the source scale. */
export type AxisExtent = { axis: 'x' | 'y'; bounds: [number, number] };
export type Domains = Partial<Record<AxisExtent['axis'], AxisExtent['bounds']>>;

export function mergeBounds(
  [min, max]: AxisExtent['bounds'],
  values: Iterable<unknown>,
): AxisExtent['bounds'] {
  for (const value of values) {
    if (typeof value !== 'number' || !Number.isFinite(value)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  return [min, max];
}

export function applyDomains(mark: MarkOptions, domains: Domains) {
  for (const axis of ['x', 'y'] as const) {
    const domain = domains[axis];
    if (!domain) continue;
    mark.scale = {
      ...mark.scale,
      [axis]: { ...mark.scale?.[axis], domain, domainMin: domain[0], domainMax: domain[1] },
    };
  }
}

export function applySourceDomains(marks: MarkOptions[], domains: Domains) {
  for (const mark of marks) {
    applyDomains(mark, {
      x: mark.encode?.x === undefined ? undefined : domains.x,
      y: mark.encode?.y === undefined ? undefined : domains.y,
    });
  }
}

/** For a shared numeric axis that encodes source values directly, not stacked totals. */
export function extendSourceScales<T extends object>(
  marks: MarkOptions[],
  mapping: G2AnnotationContext<T>['mapping'],
  extents: AxisExtent[],
  preserved?: ReadonlySet<AxisExtent['axis']>,
) {
  const domains: Domains = {};
  for (const axis of ['x', 'y'] as const) {
    const additions = extents.filter((extent) => extent.axis === axis);
    if (!additions.length) {
      // An explicit domain is already stable across legend filters.
      if (!preserved?.has(axis) || marks.some((mark) => mark.scale?.[axis]?.domain)) continue;
    }

    let bounds = mergeBounds(
      [Infinity, -Infinity],
      mapping.data.map((row) => row[mapping[axis]]),
    );
    for (const mark of marks) {
      const scale = mark.scale?.[axis];
      bounds = mergeBounds(bounds, [
        ...(scale?.domain ?? []),
        scale?.domainMin,
        scale?.domainMax,
        scale?.zero ? 0 : undefined,
      ]);
    }
    for (const addition of additions) bounds = mergeBounds(bounds, addition.bounds);
    if (bounds[0] <= bounds[1]) domains[axis] = bounds;
  }
  applySourceDomains(marks, domains);
}
