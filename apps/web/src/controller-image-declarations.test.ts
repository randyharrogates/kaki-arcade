import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { loadControllerImages } from './controller-image-declarations';

it('PLAT-031 NET-001 phone image declarations never reach rules, including through re-exports', () => {
  const visited = new Set<string>();
  const options: ts.CompilerOptions = { moduleResolution: ts.ModuleResolutionKind.Bundler };
  function visit(file: string): void {
    if (visited.has(file)) return;
    visited.add(file);
    expect(file, 'Phone image dependency must stay outside rules').not.toMatch(/\/rules\//);
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    function walk(node: ts.Node): void {
      let specifier: ts.Expression | undefined;
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) specifier = node.moduleSpecifier;
      if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
        specifier = node.arguments[0];
        expect(specifier && ts.isStringLiteralLike(specifier), 'Dynamic imports must be statically inspectable').toBe(true);
      }
      if (specifier && ts.isStringLiteralLike(specifier)) {
        const resolved = ts.resolveModuleName(specifier.text, file, options, ts.sys).resolvedModule;
        expect(resolved, `Cannot inspect ${specifier.text} from ${file}`).toBeDefined();
        if (resolved) visit(resolved.resolvedFileName);
      }
      ts.forEachChild(node, walk);
    }
    walk(source);
  }
  visit(fileURLToPath(new URL('./controller-image-declarations.ts', import.meta.url)));
});

it('PLAT-031 D-355 Wok Kaki declares no phone pictures; unknown games remain empty', async () => {
  expect(await loadControllerImages('tabao-rush')).toEqual({});
  expect(await loadControllerImages('unknown')).toEqual({});
});
