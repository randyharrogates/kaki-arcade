import {readFileSync,existsSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {builtinModules} from 'node:module';
import ts from 'typescript';
import {expect,it} from 'vitest';

it('TR-021 host-page plaque chooser has no transitive node: imports',()=>{
  const seen=new Set<string>();
  const scan=(path:string)=>{
    if(seen.has(path))return;seen.add(path);
    // Strip explicit type-only edges, which the browser never imports.
    const runtime=ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,verbatimModuleSyntax:true}}).outputText;
    const source=ts.createSourceFile(path,runtime,ts.ScriptTarget.Latest,true);
    const visit=(node:ts.Node)=>{
      const specifier=(ts.isImportDeclaration(node)||ts.isExportDeclaration(node))?node.moduleSpecifier:
        ts.isCallExpression(node)&&node.expression.kind===ts.SyntaxKind.ImportKeyword?node.arguments[0]:undefined;
      if(specifier&&ts.isStringLiteral(specifier)){
        const name=specifier.text;
        expect(name,`${path} imports ${name}`).not.toMatch(/^node:/);
        // Bare Node built-ins ('fs', 'path', 'assert/strict') are as unloadable in the page as node: ones.
        expect(builtinModules.includes(name.split('/')[0] ?? name),`${path} imports built-in ${name}`).toBe(false);
        if(name.startsWith('.')){
          const base=resolve(dirname(path),name),target=[base,`${base}.ts`,`${base}/index.ts`].find(p=>existsSync(p)&&p.endsWith('.ts'));
          if(!target)throw Error(`Unresolved import ${name} from ${path}`);
          scan(target);
        }
      }
      ts.forEachChild(node,visit);
    };
    visit(source);
  };
  scan(fileURLToPath(new URL('./labelled-station.ts',import.meta.url)));
  expect(seen.has(fileURLToPath(new URL('./plaque-reference.ts',import.meta.url)))).toBe(true);
});
