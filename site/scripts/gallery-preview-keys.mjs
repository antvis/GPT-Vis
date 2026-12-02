import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import ts from 'typescript';

export function hashParts(parts) {
  return createHash('sha256').update(JSON.stringify(parts)).digest('hex');
}

export async function galleryPreviewKeys(site, entries) {
  const sdk = resolve(site, '../src');
  const presets = join(sdk, 'theme/presets.ts');
  const messages = join(site, 'messages/zh.json');
  const translations = Object.entries(JSON.parse(readFileSync(messages, 'utf8'))).sort(
    ([left], [right]) => left.localeCompare(right, 'en'),
  );
  const publicRoot = join(site, 'public');
  const archive = join(site, 'app/gallery/seeconf-2026/SeeConfArtwork.tsx');
  const imports = new Map();
  const digests = new Map();
  const options = { moduleResolution: ts.ModuleResolutionKind.Bundler };
  const resolution = ts.createModuleResolutionCache(site, (path) => path, options);
  const shared = [
    'app/globals.css',
    'app/gallery/gallery.module.css',
    'app/components/I18nProvider.tsx',
  ].map((path) => join(site, path));
  const toolchain = [
    'next.config.ts',
    'postcss.config.mjs',
    'tsconfig.json',
    'package.json',
    'pnpm-lock.yaml',
    '../package.json',
    '../pnpm-lock.yaml',
    'scripts/gallery-preview-keys.mjs',
    'scripts/generate-gallery-previews.mjs',
  ].map((path) => join(site, path));

  function isFile(path) {
    return statSync(path, { throwIfNoEntry: false })?.isFile();
  }

  function localImport(file, specifier) {
    if (specifier === '@antv/gpt-vis') return join(sdk, 'index.ts');
    if (!specifier.startsWith('.') && !specifier.startsWith('@/')) return;
    const path = specifier.startsWith('@/')
      ? join(site, specifier.slice(2))
      : resolve(dirname(file), specifier);
    if (isFile(path)) return path;
    return ts.resolveModuleName(path, file, options, ts.sys, resolution).resolvedModule
      ?.resolvedFileName;
  }

  function inspect(file) {
    if (imports.has(file)) return imports.get(file);
    const dependencies = new Set();
    const literals = new Set();
    const info = { dependencies, literals };
    imports.set(file, info);
    if (!/\.(?:[cm]?[jt]sx?|css|json)$/.test(file)) return info;
    const text = readFileSync(file, 'utf8');

    function addImport(specifier) {
      const path = localImport(file, specifier);
      if (path && !path.includes(`${sep}node_modules${sep}`)) dependencies.add(path);
    }

    function addLiteral(value) {
      if (!file.startsWith(`${sdk}${sep}`)) literals.add(value);
      if (!/^\/(?!\/)/.test(value)) return;
      const asset = join(publicRoot, value.split(/[?#]/, 1)[0]);
      if (asset.startsWith(`${publicRoot}${sep}`) && isFile(asset)) dependencies.add(asset);
    }

    if (file.endsWith('.css')) {
      for (const [, url] of text.matchAll(/url\(\s*['"]?([^'"\s)]+)['"]?\s*\)/g)) {
        addLiteral(url);
        if (url.startsWith('.')) addImport(url);
      }
      for (const [, specifier] of text.matchAll(/@import\s+['"]([^'"]+)['"]/g))
        addImport(specifier);
    } else {
      const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest);
      function visit(node) {
        if (ts.isImportDeclaration(node) && node.importClause?.isTypeOnly) return;
        if (ts.isExportDeclaration(node) && node.isTypeOnly) return;
        if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
          if (node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
            addImport(node.moduleSpecifier.text);
            return;
          }
        }
        if (ts.isCallExpression(node)) {
          const [specifier] = node.arguments;
          if (
            specifier &&
            ts.isStringLiteralLike(specifier) &&
            (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
              (ts.isIdentifier(node.expression) && node.expression.text === 'require'))
          ) {
            addImport(specifier.text);
            return;
          }
        }
        if (ts.isStringLiteralLike(node)) addLiteral(node.text);
        node.forEachChild(visit);
      }
      visit(source);
    }
    return info;
  }

  function digest(file) {
    if (!digests.has(file))
      digests.set(file, createHash('sha256').update(readFileSync(file)).digest('hex'));
    return digests.get(file);
  }

  const { outputText } = ts.transpileModule(readFileSync(presets, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext },
  });
  const themeModule = `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`;
  const themeValues = await import(themeModule)
    .then(({ THEME_PRESETS }) => new Map(THEME_PRESETS.map((theme) => [theme.id, theme])))
    .catch(() => undefined);

  return new Map(
    entries.map(({ slug }) => {
      const work = join(site, 'content/gallery/cases', slug);
      const dependencies = new Set(toolchain);
      const literals = new Set();
      function follow(file) {
        if (file === messages || dependencies.has(file)) return;
        dependencies.add(file);
        const { dependencies: imported, literals: strings } = inspect(file);
        for (const dependency of imported) follow(dependency);
        for (const value of strings) literals.add(value);
      }
      for (const file of [...shared, join(work, 'index.tsx')]) follow(file);

      let themes = [];
      if (themeValues && dependencies.has(presets)) {
        const dataFile = join(work, 'data.json');
        if (dependencies.has(archive) && dependencies.has(dataFile)) {
          const data = JSON.parse(readFileSync(dataFile, 'utf8'));
          themes = [themeValues.get(data.content.themeId)];
          if (themes[0]) dependencies.delete(presets);
        } else if (
          ![...dependencies].some(
            (file) => file.startsWith(`${site}${sep}`) && inspect(file).dependencies.has(presets),
          )
        ) {
          themes = [...themeValues]
            .filter(([id]) => literals.has(id))
            .sort(([left], [right]) => left.localeCompare(right, 'en'))
            .map(([, theme]) => theme);
          dependencies.delete(presets);
        }
      }

      const files = [...dependencies].sort().map((file) => [relative(site, file), digest(file)]);
      const labels = translations.filter(([label]) => literals.has(label));
      return [slug, hashParts([files, themes, labels]).slice(0, 20)];
    }),
  );
}
