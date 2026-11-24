import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import ts from 'typescript';
import { expect, it } from 'vitest';

const root = new URL('../../', import.meta.url).pathname;
const roots = ['apps/web', 'packages/platform', 'packages/controller-kit', 'packages/ui', 'games/tabao-rush', 'games/peek-poker', 'games/rabakz'];
// Recognised guards, in one place. Pure frame helpers require a caller guard/note.
const guards = [
  /@media[^{}]*\(\s*prefers-reduced-motion\s*:|matchMedia\s*\(\s*['"]\(prefers-reduced-motion\s*:/,
  /\breducedMotion\s*\(/,
  /\bmotion\.matches\b/,
  /(?<![.\w])(?:enter|exit|press|expand|collapse|arc|pulse|pulseRing|crossfade|cardTurn|countUpDuration|build|still)\s*\(/,
];
const effect = /\bstyle\.(?:transition|animation)\w*\s*=|\bstyle\.setProperty\s*\(\s*['"](?:transition|animation)[\w-]*['"]|\.animate\s*\(|\bnew\s+(?:Animation|KeyframeEffect)\s*\(|\b(?:tween\w*|\w*Tween|bezierAt|crossfade|countUpAt|arcPoint|cookFrame)\s*\(|Math\.(?:floor|trunc)\(|\b(?:tick|time|now)\b[^;\n]*?>>>?\s*\d+|(?:ticker\.add|setInterval|requestAnimationFrame)\s*\(/g;
const cssEffect = /\b(?:animation|transition)(?:-[\w-]+)?\s*:|scroll-behavior\s*:\s*smooth|<animate(?:Transform|Motion)?\b/g;
function noted(source: string, offset: number): boolean {
  const lines = source.split('\n'), line = source.slice(0, offset).split('\n').length - 1;
  return lines.slice(Math.max(0,line-3),line+4).some((text, localIndex) => {
    if(!/(?:\/\/|\/\*)\s*reduced-motion:\s*\S.+/.test(text))return false;
    const scheduler=/(?:requestAnimationFrame|ticker\.add|setInterval)\s*\(/;
    const index=Math.max(0,line-3)+localIndex;
    const next=lines.slice(index+1).find(candidate=>candidate.trim()&&!/^\s*\/\//.test(candidate)) ?? '';
    return !scheduler.test(text)&&!scheduler.test(next);
  });
}
/** Match-local scope: a guard elsewhere in a file never covers an added effect. */
function violations(path: string, source: string): string[] {
  const failures: string[] = [];
  if(!effect.test(source) && !cssEffect.test(source)) { effect.lastIndex=0;cssEffect.lastIndex=0;return []; }
  effect.lastIndex=0;cssEffect.lastIndex=0;
  const code = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  // One preorder traversal indexes source ranges, lexical scopes and bindings.
  const nodes: ts.Node[] = [];
  const declarations = new Map<string, ts.Node>();
  const scopes = new Map<ts.Node, ts.Node>();
  const blocks = new Map<ts.Node, ts.Block[]>();
  function index(node: ts.Node, scope: ts.Node, enclosing: ts.Block[]) {
    nodes.push(node); scopes.set(node, scope); blocks.set(node, enclosing);
    if ((ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node)) && node.name) declarations.set(node.name.getText(code), node);
    if (ts.isVariableDeclaration(node)) declarations.set(node.name.getText(code), node);
    const next = ts.isFunctionLike(node) || ts.isClassDeclaration(node) ? node : scope;
    ts.forEachChild(node, child => { index(child, next, ts.isBlock(node) ? [...enclosing, node] : enclosing); });
  }
  index(code, code, []);
  const starts = nodes.map(node => node.getStart(code));
  function at(offset: number): ts.Node {
    let lo=0, hi=nodes.length;
    while(lo<hi) { const mid=(lo+hi)>>>1; if((starts[mid] ?? 0)<=offset)lo=mid+1;else hi=mid; }
    let node=nodes[Math.max(0,lo-1)] ?? code;
    while(node!==code && node.end<=offset)node=node.parent;
    return node;
  }
  function resolve(expression: ts.Node): ts.Node | undefined {
    if(ts.isArrowFunction(expression)||ts.isFunctionExpression(expression))return expression;
    if(ts.isPropertyAccessExpression(expression) && expression.expression.kind===ts.SyntaxKind.ThisKeyword) {
      let owner: ts.Node=expression;
      while(owner!==code && !ts.isClassDeclaration(owner))owner=owner.parent;
      if(ts.isClassDeclaration(owner))return owner.members.find(member=>member.name?.getText(code)===expression.name.text);
    }
    const declaration=declarations.get(expression.getText(code));
    return declaration && ts.isVariableDeclaration(declaration) ? declaration.initializer : declaration;
  }
  function guarded(best: ts.Node): boolean {
    for(let node=best;node!==code;node=node.parent) {
      if(ts.isIfStatement(node)||ts.isConditionalExpression(node)) {
        const condition=ts.isIfStatement(node)?node.expression:node.condition;
        const branch=ts.isIfStatement(node)?node.thenStatement:node.whenTrue;
        if(/(?:^|&&)\s*!\s*(?:reducedMotion\(\)|motion\.matches)(?:\s*&&|$)/.test(condition.getText(code).trim()) && branch.pos<=best.pos && branch.end>=best.end)return true;
      }
      if(ts.isFunctionLike(node))break;
    }
    for(const block of blocks.get(best) ?? []) {
      if(scopes.get(block)!==scopes.get(best))continue;
      for(const statement of block.statements) {
        if(statement.pos>=best.pos)break;
        if(ts.isIfStatement(statement) && /(?:^|\|\|)\s*(?:reducedMotion\(\)|motion\.matches)(?:\s*\|\||$)/.test(statement.expression.getText(code).trim()) && (ts.isReturnStatement(statement.thenStatement)||(ts.isBlock(statement.thenStatement)&&statement.thenStatement.statements.some(ts.isReturnStatement))))return true;
      }
    }
    return false;
  }
  function scheduledBody(offset: number): string {
    let call=at(offset);
    while(call!==code&&!ts.isCallExpression(call))call=call.parent;
    if(!ts.isCallExpression(call)||!call.arguments[0])return '';
    const seen=new Set<ts.Node>();
    let unguarded='';
    function follow(target: ts.Node, depth: number) {
      const body=resolve(target);if(!body||seen.has(body))return;seen.add(body);
      function visit(node: ts.Node) {
        if(ts.isBinaryExpression(node)||ts.isPostfixUnaryExpression(node)||ts.isPrefixUnaryExpression(node)||ts.isCallExpression(node)) {
          const text=node.getText(code);
          if(/(?:\.(?:x|y|alpha|opacity|texture|frame|currentFrame)|style\.(?:left|top|transform)|position\.set)\s*(?:[+*\-/]?=|\+\+|--|\()/.test(text) && !guarded(node) && !noted(source,node.getStart(code)))unguarded+=text;
        }
        if(depth<2&&ts.isCallExpression(node)&&!guarded(node))follow(node.expression,depth+1);
        ts.forEachChild(node,visit);
      }
      visit(body);
    }
    follow(call.arguments[0],0);return unguarded;
  }
  function context(offset: number): string {
    const best=at(offset);
    let statementNode=best;
    while(statementNode!==code && (!ts.isStatement(statementNode)||ts.isBlock(statementNode)))statementNode=statementNode.parent;
    let text=statementNode.getText(code);
    const seen=new Set<string>();
    function dependencies(node: ts.Node) {
      if(ts.isIdentifier(node)&&!seen.has(node.text)) {
        seen.add(node.text);const declaration=declarations.get(node.text);
        if(declaration&&ts.isVariableDeclaration(declaration)&&declaration.initializer&&declaration!==node.parent) {
          text+=declaration.initializer.getText(code);dependencies(declaration.initializer);
        }
      }
      ts.forEachChild(node,dependencies);
    }
    dependencies(statementNode);
    const prevented=guarded(best) || /!reduced\b/.test(text) && text.includes('reducedMotion()') || /(?:reducedMotion\(\)|motion\.matches)\s*\?\s*(?:0|1)\s*:/.test(text) || /cookFrame\([^;]*,\s*motion\.matches\)/.test(text);
    return text.replace(/\breducedMotion\s*\(/g, 'unguardedPreference(').replace(/\bmotion\.matches/g,'unguardedPreference') + (prevented?' !reducedMotion() ':'');
  }
  for (const pattern of [effect, cssEffect]) for (const match of source.matchAll(pattern)) {
    const offset = match.index;
    // Declarations and precomputed easing lookup tables do not schedule or apply
    // an effect. Runtime helper invocations remain matches.
    if (/^\w+\s*\($/.test(match[0]) && /function\s+$/.test(source.slice(Math.max(0, offset-30),offset))) continue;
    if (match[0].startsWith('bezierAt') && /Array\.from\(\{\s*length:\s*(?:duration\.\w+|leaveDuration)\s*\+\s*1\s*\}/.test(context(offset))) continue;
    // Ignore comments/string prose for JS effects. CSS/HTML declarations are scanned as text.
    {
      const line = source.slice(source.lastIndexOf('\n', offset) + 1, offset);
      if (/^\s*(?:\/\/|\*|\/\*)/.test(line)) continue;
    }
    if (pattern === cssEffect && /\.(?:tsx?|m?js)$/.test(path) && !/['"`]/.test(source.slice(Math.max(0, offset - 1), offset)) && /(?:animation|transition):\s*(?:Animation|number|string)/.test(source.slice(offset, offset + 60))) continue;
    if (/(?:ticker|setInterval|requestAnimationFrame)/.test(match[0]) && !/(?:\.(?:x|y|alpha|opacity|texture)|style\.(?:left|top|transform)|\.(?:frame|currentFrame)|position\.set)\s*(?:[+*\-/]?=|\+\+|--|\()/.test(scheduledBody(offset))) continue;
    
    const scheduler = /(?:ticker|setInterval|requestAnimationFrame)/.test(match[0]);
    if (match[0].startsWith('Math.')) {
      let call=at(offset);
      while(call!==code&&!ts.isCallExpression(call))call=call.parent;
      if(!ts.isCallExpression(call))continue;
      function clockDependent(node: ts.Node, depth: number): boolean {
        if(ts.isIdentifier(node)) {
          if(/^(?:tick|time|now|elapsed)$/i.test(node.text))return true;
          const declaration=declarations.get(node.text);
          if(depth>0&&declaration&&ts.isVariableDeclaration(declaration)&&declaration.initializer&&clockDependent(declaration.initializer,depth-1))return true;
        }
        return ts.forEachChild(node,child=>clockDependent(child,depth)?true:undefined)===true;
      }
      if(!call.arguments[0]||!clockDependent(call.arguments[0],2))continue;
      const modulo=ts.isBinaryExpression(call.parent)&&call.parent.operatorToken.kind===ts.SyntaxKind.PercentToken&&call.parent.left===call;
      // Modulo clock samples are frame indices regardless of the downstream lookup.
      // Preserve the existing non-modulo frame/texture checks too.
      if(!modulo&&!/(?:frame|Frame|sprite|Sprite|\.texture)/.test(context(offset)))continue;
    }
    // Scheduler notes cannot exempt writes inside their callback.
    if (!scheduler && noted(source, offset)) continue;
    let local = context(offset);
    if (pattern === cssEffect && /^(?:animation|transition)(?:-[\w-]+)?\s*:\s*none\s*(?:[;}!]|$)/.test(source.slice(offset))) continue;
    if (pattern === cssEffect) {
      // Innermost CSS rule plus enclosing @media headers, using a brace stack.
      const stack: string[] = [];
      let start = 0;
      for (let i = 0; i < offset; i++) {
        if (source[i] === '{') { stack.push(source.slice(start, i)); start = i + 1; }
        if (source[i] === '}') { stack.pop(); start = i + 1; }
      }
      const end = source.indexOf('}', offset);
      local = stack.join('\n') + source.slice(start, end < 0 ? source.length : end);
      local = local.replace(/prefers-reduced-motion\s*:\s*reduce\b/g,'disabled-media');
    }
    // A builder's keyframes do not guard independently overridden timing.
    const overridesTiming = /\breduced\s*:\s*false|\bduration\s*[:,]/.test(local);
    if (!guards.some((guard, index) => guard.test(local) && (index !== 3 || !overridesTiming))) failures.push(`${path}:${String(source.slice(0, offset).split('\n').length)}: ${match[0]}`);
  }
  return failures;
}
function files(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    if (['node_modules', 'dist'].includes(entry.name)) return [];
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return files(path);
    return /\.(?:tsx?|css|html|m?js)$/.test(path) && !/\.(?:test|fixture)\.[^.]+$/.test(path) ? [path] : [];
  });
}
it('NFR-A11Y requires a guard for each effect in the tree', () => {
  expect(roots.flatMap(folder => files(join(root, folder))).flatMap(path => violations(relative(root, path), readFileSync(path, 'utf8')))).toEqual([]);
}, 30_000);
it('NFR-A11Y rejects each planted technique, including tick frames in a new file', () => {
  const fixtures = [
    readFileSync(new URL('./fixtures/unguarded.txt', import.meta.url), 'utf8'),
    '.x { transition: opacity 233ms; }', '.x { animation: pulse 1s; }',
    'el.animate(frames, {duration: 233});', 'el.animate(enter({reduced:false}).keyframes, enter({reduced:false}).options);', 'tweenPosition(el);',
    'style.transition = "opacity 233ms";', 'el.style.animationName = "pulse";',
    'el.style.setProperty("transition", "opacity 233ms");', 'el.style.setProperty("animation-duration", "1s");',
    'el.animate(enter().keyframes, {duration: 233});',
    'new Animation(effect);', 'new KeyframeEffect(el, frames);',
    '.x { scroll-behavior: smooth; }', '.x { animation: pulse 1s; content: "prefers-reduced-motion"; }', '<svg><animate attributeName="x" /></svg>',
    '// reduced-motion: scheduler note must not cover callback writes.\nrequestAnimationFrame(() => {\n sprite.x += 1;\n});',
    'requestAnimationFrame(() => { // reduced-motion: scheduler note cannot cover writes.\n sprite.x += 1;\n});',
    'ticker.add(() => { sprite.texture = next; });',
    'const slot = Math.floor(view.tick/6) % ids.length; assets.frames.get(ids[slot]);',
    'const elapsed = view.tick - start; const sample = elapsed*fps; const slot = Math.floor(sample) % n; assets.frames.get(ids[slot]);',
    'const clock = view.tick - start; const sample = clock*fps; const slot = Math.floor(sample) % n; assets.frames.get(ids[slot]);',
    'const slot = Math.trunc(view.tick/6) % ids.length; assets.frames.get(ids[slot]);',
    'ticker.add(() => { sprite.x += 1; });', 'requestAnimationFrame(() => { sprite.alpha -= 0.1; });', 'setInterval(() => { el.style.opacity -= 0.1; }, 16);',
    readFileSync(new URL('./fixtures/tick-indexed.txt', import.meta.url), 'utf8'),
    'class App { loop(){ this.x++; } start(){ requestAnimationFrame(() => this.loop()); } }',
    'class App { update(){ this.x++; } start(){ app.ticker.add(this.update, this); } }',
    'function move(){ x.texture = frames[i]; x.x++; } ticker.add(() => move());',
    'function step(){ if(!motion.matches) other(); sprite.x += 1; } ticker.add(step);',
    'ticker.add(() => { if(!motion.matches) other(); sprite.x += 1; });',
    'const i = Math.floor(tick/6) % n; x.texture = frames[i];',
    'function loop() { sprite.x += 1; } requestAnimationFrame(loop);',
    'const update = () => { sprite.alpha -= .1; }; ticker.add(update);',
    'const update = function() { sprite.y++; sprite.y += 1; }; setInterval(update,16);',
    'ctx.arc(0,0,1,0,6); el.animate(a,b);',
    'const frame = Math.trunc(now / 16) % 8;',
    'const frame = time >> 4;',
    'const frame = Math.floor(now / 16);',
    'if (reducedMotion()) el.animate(a,b);',
    'function loop() { if (reducedMotion()) sprite.x += 1; } requestAnimationFrame(loop);',
    'const update = () => { sprite.frame = next; }; ticker.add(update);',
    'function update() { sprite.x++; } setInterval(update,16);',
    '@media (prefers-reduced-motion: reduce) { .x { animation: pulse 1s; } }',
  ];
  for (const fixture of fixtures) {
    expect(violations('new-file.ts', fixture), fixture).not.toHaveLength(0);
    expect(violations('existing.ts', `function guarded() { if (!reducedMotion()) el.animate(a, b); }\n${fixture}`), fixture).not.toHaveLength(0);
  }
});
it('NFR-A11Y allows non-motion edits and recognised local guards', () => {
  for (const source of [
    'const answer = 42;', 'transition: none;', 'animation: none;',
    'if (!reducedMotion()) el.animate(a,b);\nconst addedWithoutMotion = 42;',
    'if (!reducedMotion()) el.animate(a,b);',
    'if (!motion.matches) el.animate(a,b);',
    'el.animate(enter().keyframes, enter().options);',
    '@media (prefers-reduced-motion: no-preference) { .x { animation: pulse 1s; } }',
    '// reduced-motion: caller picker-route.tsx checks reducedMotion before this helper.\nel.animate(a,b);',
  ]) expect(violations('edited.ts', source)).toEqual([]);
  expect(violations('edited.css', '@media (prefers-reduced-motion: no-preference) {.a { animation: pulse 1s; }}\n.b { animation: pulse 1s; }')).toHaveLength(1);
  expect(violations('edited.ts', 'function f() { if (!reducedMotion()) el.animate(a,b); el.animate(c,d); }')).toHaveLength(1);
});
it('NFR-A11Y retains shared zero-duration CSS guards and the 34px in-play TV floor', () => {
  const css = readFileSync(join(root, 'packages/ui/tokens.css'), 'utf8');
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  for (const name of ['fast', 'base', 'slow', 'arc', 'count-up']) expect(reduced).toContain(`--ka-duration-${name}: 0ms;`);
  expect(reduced).toContain('--ka-stagger: 0ms;');
  expect(readFileSync(join(root, 'packages/ui/src/type.ts'), 'utf8')).toContain('body: 34');
});
