import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
const root=process.cwd();
const requireWeb=createRequire(root+'/apps/web/package.json');
const {build}=await import(pathToFileURL(requireWeb.resolve('vite')).href);
const test=readFileSync(root+'/games/tabao-rush/host/text.dom.test.ts','utf8');
const source=test.split('load:(id:string)=>id===entry?`')[1].split('`:undefined,')[0];
if(source.includes('${'))throw Error('Unexpected interpolation');
const entry=root+'/games/tabao-rush/host/text-cards.fixture.ts';
const bundle=await build({configFile:false,build:{write:false,target:'esnext',minify:false,rolldownOptions:{output:{codeSplitting:false}},lib:{entry,formats:['es']}},plugins:[{name:'text-cards-fixture',resolveId:id=>id===entry?id:undefined,load:id=>id===entry?source:undefined}]});
const output=Array.isArray(bundle)?bundle[0]:bundle;
const chunk=output.output.find(item=>item.type==='chunk');
writeFileSync(root+'/uat/evidence/X-29/round4/text-cards.bundle.js',chunk.code);
console.log('Fixture entry: '+entry+'\n'+source);
for(const name of ['x29Piece','x29Layout','plaqueNameLayout','nameText','fittedText','routeChipLayout','paintOrderRoute']){
 if(!chunk.code.includes('function '+name+'('))throw Error('Missing definition: '+name);
 console.log('Defined in bundle: '+name);
}
// Evaluate the module in Node with a minimal window: checkCards must be installed,
// without invoking canvas checks or launching any browser.
globalThis.window={};
await import('data:text/javascript;base64,'+Buffer.from(chunk.code).toString('base64'));
if(typeof window.checkCards!=='function')throw Error('Missing checkCards');
console.log('Bundled module executes and defines checkCards under Node.');

const requireRoot=createRequire(root+'/package.json');
const {Linter}=requireRoot('eslint');
const ts=requireRoot('typescript');
const dom=ts.createSourceFile('lib.dom.d.ts',readFileSync(requireRoot.resolve('typescript/lib/lib.dom.d.ts'),'utf8'),ts.ScriptTarget.Latest,true);
const browserGlobals={};
for(const statement of dom.statements){
 if(ts.isVariableStatement(statement))for(const declaration of statement.declarationList.declarations)browserGlobals[declaration.name.getText(dom)]='readonly';
 if(ts.isFunctionDeclaration(statement)&&statement.name)browserGlobals[statement.name.text]='readonly';
}
const messages=new Linter().verify(chunk.code,[{languageOptions:{ecmaVersion:'latest',sourceType:'module',globals:browserGlobals},rules:{'no-undef':'error'}}]);
console.log('Bundle no-undef audit: '+JSON.stringify(messages));
if(messages.length)throw Error('Undefined identifiers in bundle');
