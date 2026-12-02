import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const reservedSlugs = new Set(['collections', 'contribute']);
const fail = (file, message) => {
  throw new Error(`${file}: ${message}`);
};

// Read literals rather than importing contributor code. This also works when an
// index.tsx has 'use client', hooks, CSS imports, or browser-only dependencies.
function literal(node, source, file) {
  if (
    ts.isAsExpression(node) ||
    ts.isSatisfiesExpression(node) ||
    ts.isParenthesizedExpression(node)
  )
    return literal(node.expression, source, file);
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isArrayLiteralExpression(node))
    return node.elements.map((item) => literal(item, source, file));
  if (ts.isObjectLiteralExpression(node)) {
    const result = {};
    for (const property of node.properties) {
      if (!ts.isPropertyAssignment(property) || ts.isComputedPropertyName(property.name))
        fail(
          file,
          'metadata must use literal properties; imports, spreads, and function calls are not supported',
        );
      const key = property.name.text;
      if (['__proto__', 'constructor', 'prototype'].includes(key) || Object.hasOwn(result, key))
        fail(file, `invalid or duplicate metadata key: ${key}`);
      result[key] = literal(property.initializer, source, file);
    }
    return result;
  }
  fail(
    file,
    `metadata must be a static object literal, found ${node.getText(source).slice(0, 80)}`,
  );
}

function text(value, label, file) {
  if (typeof value !== 'string' || !value.trim()) fail(file, `${label} must be a non-empty string`);
}
function url(value, label, file) {
  if (value === undefined) return;
  try {
    if (!['https:', 'http:'].includes(new URL(value).protocol)) throw new Error();
  } catch {
    fail(file, `${label} must be an absolute http(s) URL`);
  }
}

export function readEntry(file, slug) {
  if (!slugPattern.test(slug)) fail(file, 'use a lowercase, hyphenated directory name');
  if (reservedSlugs.has(slug)) fail(file, `reserved work slug: ${slug}`);
  const source = ts.createSourceFile(
    file,
    readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  if (source.parseDiagnostics.length)
    fail(file, ts.flattenDiagnosticMessageText(source.parseDiagnostics[0].messageText, '\n'));
  let metadata;
  let defaultExport = false;
  for (const statement of source.statements) {
    const exported = statement.modifiers?.some((item) => item.kind === ts.SyntaxKind.ExportKeyword);
    if (ts.isExportAssignment(statement) && !statement.isExportEquals) defaultExport = true;
    if (exported && statement.modifiers?.some((item) => item.kind === ts.SyntaxKind.DefaultKeyword))
      defaultExport = true;
    if (!exported || !ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (
        ts.isIdentifier(declaration.name) &&
        declaration.name.text === 'metadata' &&
        declaration.initializer
      ) {
        if (!(statement.declarationList.flags & ts.NodeFlags.Const))
          fail(file, 'export metadata with const');
        metadata = literal(declaration.initializer, source, file);
      }
    }
  }
  if (!defaultExport) fail(file, 'export a default React component');
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata))
    fail(file, 'export const metadata = { ... } is required');
  const allowed = new Set(['title', 'description', 'locale', 'author', 'tags', 'sources']);
  for (const key of Object.keys(metadata))
    if (!allowed.has(key)) fail(file, `unknown metadata field: ${key}`);
  text(metadata.title, 'title', file);
  text(metadata.description, 'description', file);
  if (metadata.locale !== undefined && !['en', 'zh'].includes(metadata.locale))
    fail(file, "locale must be 'en' or 'zh'");
  text(metadata.author?.name, 'author.name', file);
  url(metadata.author?.url, 'author.url', file);
  if (
    metadata.tags !== undefined &&
    (!Array.isArray(metadata.tags) ||
      metadata.tags.some((tag) => typeof tag !== 'string' || !tag.trim()))
  )
    fail(file, 'tags must be an array of non-empty strings');
  if (!Array.isArray(metadata.sources) || !metadata.sources.length)
    fail(file, 'provide at least one source (including a label for synthetic data)');
  for (const item of metadata.sources) {
    text(item?.label, 'sources[].label', file);
    url(item.url, 'sources[].url', file);
    if (item.license !== undefined) text(item.license, 'sources[].license', file);
  }
  return { ...metadata, slug, href: `/gallery/${slug}` };
}

export function readCatalog(root) {
  const entries = readdirSync(join(root, 'cases'), { withFileTypes: true })
    .filter((item) => item.isDirectory() && !item.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))
    .map((item) => readEntry(join(root, 'cases', item.name, 'index.tsx'), item.name));
  const known = new Set(entries.map((entry) => entry.slug));
  const collections = readdirSync(join(root, 'collections'))
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((name) => {
      const file = join(root, 'collections', name);
      const collection = JSON.parse(readFileSync(file, 'utf8'));
      const slug = name.slice(0, -5);
      if (!slugPattern.test(slug)) fail(file, 'invalid collection filename');
      text(collection.title, 'title', file);
      text(collection.description, 'description', file);
      if (!Array.isArray(collection.cases) || !collection.cases.length)
        fail(file, 'cases must be a non-empty array');
      if (new Set(collection.cases).size !== collection.cases.length)
        fail(file, 'duplicate case reference');
      for (const id of collection.cases) if (!known.has(id)) fail(file, `unknown case: ${id}`);
      if (
        collection.featured !== undefined &&
        (!Array.isArray(collection.featured) ||
          collection.featured.some((id) => !collection.cases.includes(id)))
      )
        fail(file, 'featured entries must belong to this collection');
      return { ...collection, slug };
    });
  return { entries, collections };
}
