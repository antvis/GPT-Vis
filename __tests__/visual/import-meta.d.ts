// Vitest's Vite transform expands the fixture globs; no separate Vite dependency is needed.
interface ImportMeta {
  glob<T>(pattern: string, options: { eager: true; import: 'default' }): Record<string, T>;
}
