/** Decimal places in the input's shortest representation, including scientific notation. */
export function getNumberPrecision(value: number): number {
  if (!Number.isFinite(value) || Number.isInteger(value)) return 0;
  const [coefficient, exponent = '0'] = String(value).split('e');
  return (coefficient.split('.')[1]?.length ?? 0) - Number(exponent);
}

export function roundNumber(value: number, precision: number): number {
  // Preserve very small values outside the range supported by toFixed.
  return precision > 100 ? value : Number(value.toFixed(precision));
}

/** Decimal additions cannot introduce more fractional places than either operand. */
export function addSafe(a: number, b: number): number {
  const sum = a + b;
  if (Number.isInteger(sum) || !Number.isFinite(sum)) return sum;
  return roundNumber(sum, Math.max(getNumberPrecision(a), getNumberPrecision(b)));
}

export function subtractSafe(a: number, b: number): number {
  return addSafe(a, -b);
}
