type Coordinates = { x: number; y: number | string };

/** X is always numeric. Infer Y from the whole dataset without converting strings. */
export function hasScatterCategories(data: readonly Coordinates[]) {
  let yType: 'number' | 'string' | undefined;
  for (const [index, row] of data.entries()) {
    if (!Number.isFinite(row?.x))
      throw new Error(
        `Invalid scatter data: row ${index + 1}, axis x needs a finite number; put categories on y.`,
      );
    const type = typeof row.y;
    if ((type !== 'number' && type !== 'string') || (type === 'number' && !Number.isFinite(row.y)))
      throw new Error(
        `Invalid scatter data: row ${index + 1}, axis y needs a finite number or a string.`,
      );
    if (yType && yType !== type)
      throw new Error(`Invalid scatter data: row ${index + 1}, axis y mixes numbers and strings.`);
    yType = type;
  }
  return yType === 'string';
}

/** Separate ties along the category band without changing the measured value. */
export function getScatterTieOffsets<T extends Coordinates>(pairs: readonly [T, T][]) {
  const offsets = new Map<T, -1 | 1>();
  for (const [first, second] of pairs) {
    if (first.x !== second.x) continue;
    offsets.set(first, -1);
    offsets.set(second, 1);
  }
  return offsets;
}
