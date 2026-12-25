import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import ts from 'typescript';
import {parse} from '@formatjs/icu-messageformat-parser';
import {IntlMessageFormat} from 'intl-messageformat';

const locales = ['en', 'pl', 'es', 'de', 'fr', 'pt', 'sv'];
const messages = Object.fromEntries(locales.map(locale => [locale, JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'))]));
function flatten(value, prefix = '', result = {}) {
  if (typeof value === 'string') result[prefix] = value;
  else for (const [key, child] of Object.entries(value)) flatten(child, prefix ? `${prefix}.${key}` : key, result);
  return result;
}
function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, shape(value[key])]));
  return typeof value;
}
const reference = flatten(messages.en);
function argumentsIn(ast, result = new Set()) {
  for (const token of ast) {
    if (token.type !== 0 && token.type !== 7) result.add(`${token.type}:${token.value}`);
    if (token.options) for (const option of Object.values(token.options)) argumentsIn(option.value, result);
    if (token.children) argumentsIn(token.children, result);
  }
  return [...result].sort();
}

test('all seven locales have identical keys, types and array lengths', () => {
  const routing = readFileSync('i18n/routing.ts', 'utf8');
  const declared = routing.match(/locales:\s*\[([^\]]+)\]/)[1].match(/"[a-z]+"/g).map(s => JSON.parse(s));
  assert.deepEqual([...declared].sort(), [...locales].sort());
  for (const locale of locales) assert.deepEqual(shape(messages[locale]), shape(messages.en), locale);
});
test('every message parses, formats, and preserves the English interpolation arguments', () => {
  for (const locale of locales) for (const [key, value] of Object.entries(flatten(messages[locale]))) {
    assert(value.trim() || key === 'Pay.headline.after', `${locale}:${key} is empty`);
    assert(!value.includes('\uFFFD'), `${locale}:${key} contains a replacement character`);
    const ast = parse(value);
    assert.deepEqual(argumentsIn(ast), argumentsIn(parse(reference[key])), `${locale}:${key}`);
    const formatted = new IntlMessageFormat(value, locale).format({current: 1, total: 25, number: 1, trait: 'example', name: 'Alex', date: '2026-12-25'});
    assert.equal(typeof formatted, 'string', `${locale}:${key}`);
  }
});
test('every profile and scored question is present in every language', () => {
  const sections = ['core','daily','strengths','watchOut','underPressure','relationships'];
  const questionIds = ['E','O','C','A','N'].flatMap(trait => Array.from({length:5}, (_, i) => `${trait}${i + 1}`));
  for (const locale of locales) {
    const m = messages[locale];
    assert.deepEqual(Object.keys(m.Questions).sort(), questionIds.sort(), locale);
    assert.deepEqual(Object.keys(m.Scale), ['1','2','3','4','5']);
    assert.equal(Object.keys(m.Types).length,16);
    assert.equal(Object.keys(m.Profiles).length,16);
    for (let n=1;n<=16;n++) {
      const id=`P${String(n).padStart(2,'0')}`;
      assert(m.Types[id].name && m.Types[id].desc, `${locale}:${id}`);
      assert.deepEqual(Object.keys(m.Profiles[id]).sort(), [...sections].sort());
      for (const key of sections) assert(m.Profiles[id][key].length > 0);
    }
  }
});
function files(dir) {
  return readdirSync(dir, {withFileTypes:true}).flatMap(entry => entry.isDirectory() ? files(join(dir,entry.name)) : /\.tsx?$/.test(entry.name) ? [join(dir,entry.name)] : []);
}
test('literal translation calls in the app resolve in all locales', () => {
  let checked=0;
  for (const file of files('app')) {
    const source=ts.createSourceFile(file,readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
    const namespaces=new Map();
    const walk=(node,visit)=>{visit(node);ts.forEachChild(node,child=>walk(child,visit));};
    walk(source,node=>{
      if(!ts.isVariableDeclaration(node)||!ts.isIdentifier(node.name)||!node.initializer)return;
      const expr=ts.isAwaitExpression(node.initializer)?node.initializer.expression:node.initializer;
      if(!ts.isCallExpression(expr)||!ts.isIdentifier(expr.expression)||!['useTranslations','getTranslations'].includes(expr.expression.text))return;
      const arg=expr.arguments[0];
      if(arg&&ts.isStringLiteral(arg))namespaces.set(node.name.text,arg.text);
      else if(arg&&ts.isObjectLiteralExpression(arg)){
        const ns=arg.properties.find(p=>ts.isPropertyAssignment(p)&&p.name.getText(source)==='namespace');
        if(ns&&ts.isStringLiteral(ns.initializer))namespaces.set(node.name.text,ns.initializer.text);
      }
    });
    walk(source,node=>{
      if(!ts.isCallExpression(node)||!node.arguments[0]||!ts.isStringLiteral(node.arguments[0]))return;
      const callee=ts.isPropertyAccessExpression(node.expression)?node.expression.expression:node.expression;
      if(!ts.isIdentifier(callee)||!namespaces.has(callee.text))return;
      const path=`${namespaces.get(callee.text)}.${node.arguments[0].text}`;
      for(const locale of locales){
        const value=path.split('.').reduce((value,k)=>value?.[k],messages[locale]);
        assert.notEqual(value,undefined,`${file}: ${locale}:${path}`);
      }
      checked++;
    });
  }
  assert(checked>100,`Expected to audit real translation calls, found ${checked}`);
});
test('payment errors use translations and French/Portuguese forms of address stay consistent', () => {
  const pay=readFileSync('app/[locale]/pay/page.tsx','utf8');
  assert(pay.includes('alert(t("errors.unlock"))'));
  assert(pay.includes('alert(t("errors.checkout"))'));
  assert(!/alert\("/.test(pay));
  // These passages address the reader and their friends together: plural is intentional.
  const pluralFrench = new Set(['Home.avatarTeaser.body', 'Pay.profilesTeaserBody', 'Profiles.P13.relationships.0']);
  for(const [key,value] of Object.entries(flatten(messages.fr)))if(!pluralFrench.has(key))assert(!/\b(votre|vos|vous|débloquez|révélez|copiez)\b/i.test(value),`fr:${key}`);
  for(const [key,value] of Object.entries(flatten(messages.pt)))assert(!/\b(você|vocês|compartilhar|compartilhe)\b/i.test(value),`pt:${key}`);
});
