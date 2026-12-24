import { afterEach, expect, it, vi } from 'vitest';
import { resolveContainer } from '../../src/util/container';

afterEach(() => vi.unstubAllGlobals());

it('accepts elements without a browser and reports unresolved server-side targets', () => {
  const element = {} as HTMLElement;
  expect(resolveContainer(element)).toBe(element);
  expect(() => resolveContainer('#chart')).toThrow('non-browser');
});

it('resolves G2 IDs before interpreting strings as selectors', () => {
  const element = {} as HTMLElement;
  const querySelector = vi.fn((selector: string) => (selector === '.plot > div' ? element : null));
  vi.stubGlobal('document', {
    getElementById: (id: string) => (id === '123' ? element : null),
    querySelector,
  });
  expect(resolveContainer('123')).toBe(element);
  expect(resolveContainer('#123')).toBe(element);
  expect(querySelector).not.toHaveBeenCalled();
  expect(resolveContainer('.plot > div')).toBe(element);
  expect(() => resolveContainer('#missing')).toThrow('"#missing" not found');
});
