const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
function load(file, imports = {}, globals = {}) {
  const code = ts.transpileModule(readFileSync(file, 'utf8'), {compilerOptions: {module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, esModuleInterop:true}}).outputText;
  const exports = {};
  vm.runInNewContext(code, {exports, require: name => imports[name] ?? require(name), process, console, URL, Request, Response, TextDecoder, Uint8Array, ...globals});
  return exports;
}
const locales = ['pl','en','sv','es','de','fr','pt'];
const site = load('lib/site.ts');
const seo = load('lib/seo-metadata.ts', {
  'next-intl/server': {getTranslations: async ({locale}) => {
    const messages = JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8')).Website;
    return key => {const result = key.split('.').reduce((value,k) => value?.[k], messages); assert.equal(typeof result, 'string', key); return result;};
  }},
  'next/navigation': {notFound: () => {throw Error('notFound');}},
  '@/i18n/routing': {locales}, '@/lib/site': site,
  './seo-copy.json': JSON.parse(readFileSync('lib/seo-copy.json', 'utf8')),
});
test('all 63 public pages have distinct, appropriately sized metadata and canonical URLs', async () => {
  const titles = new Set();
  for(const locale of locales) for(const [page, path] of Object.entries(seo.SEO_PAGES)) {
    const m = await seo.pageMetadata(locale,page);
    const title = m.title.absolute;
    assert(title.length >= 30 && title.length <= 60, `${locale}/${path} title ${title.length}`);
    assert(m.description.length >=110 && m.description.length<=160, `${locale}/${path} description ${m.description.length}`);
    assert(!titles.has(title), `Duplicate title ${title}`); titles.add(title);
    assert.equal(m.alternates.canonical, `${site.SITE_URL}/${locale}${path?'/'+path:''}`);
    assert.equal(m.openGraph.url, m.alternates.canonical);
    assert.equal(m.openGraph.description, m.description);
    assert.equal(m.twitter.title, title);
    if (!['privacy','terms'].includes(page)) assert.equal(Object.keys(m.alternates.languages).length,7);
  }
  await assert.rejects(seo.pageMetadata('xx','home'), /notFound/);
});
test('already valid titles and descriptions stay intact unless duplicated across languages', async () => {
  const overrides = JSON.parse(readFileSync('lib/seo-copy.json','utf8'));
  for(const locale of locales) {
    const w=JSON.parse(readFileSync(`messages/${locale}.json`,'utf8')).Website;
    for(const page of Object.keys(seo.SEO_PAGES).filter(p=>!['privacy','terms'].includes(p))) {
      const oldTitle=page==='home'?w.home.title:`${w.titles[page]} | tellmejoe.`;
      const oldDescription=page==='home'?w.home.description:w.descriptions[page];
      const m=await seo.pageMetadata(locale,page);
      if(!overrides[locale][page]?.title)assert.equal(m.title.absolute,oldTitle);
      if(!overrides[locale][page]?.description)assert.equal(m.description,oldDescription);
      else assert(oldDescription.length<110 || oldDescription.length>160, `Unnecessary description edit ${locale}/${page}`);
    }
  }
});
const schema = load('lib/structured-data.ts', {'@/lib/site':site});
test('schema reflects the real page type and dates, without invented authors or profiles', () => {
  for(const page of ['pricing','sample','about','compare16','compareMind','privacy','terms']) {
    const data=schema.pageSchema({page,locale:'pl',url:site.SITE_URL+'/pl/'+page,name:'Example',description:'Existing content'});
    const webpage=data['@graph'][1];
    assert.equal(webpage['@type'],page==='about'?'AboutPage':'WebPage');
    assert.equal(webpage.inLanguage,['privacy','terms'].includes(page)?'en':'pl');
    assert.equal(webpage.dateModified,['privacy','terms'].includes(page)?'2026-02-12':site.AUDIT_UPDATED);
    assert(!('author' in webpage));assert(!('datePublished' in webpage));
    assert(!('sameAs' in data['@graph'][0]));
  }
  assert(!schema.jsonLd({text:'</script><img src=x>'}).includes('<'));
});
test('CSP reports are bounded and logs omit paths, query strings and submitted text', async () => {
  const logs=[];
  const {POST}=load('app/api/csp-report/route.ts',{}, {console:{warn:(...args)=>logs.push(args)}});
  const req=(body,type='application/csp-report')=>new Request('https://www.hellotmj.com/api/csp-report',{method:'POST',headers:{'content-type':type},body});
  const valid={'csp-report':{'effective-directive':'connect-src','blocked-uri':'https://example.com/private?email=secret','document-uri':'https://www.hellotmj.com/?sensitive=secret','script-sample':'secret'}};
  assert.equal((await POST(req(JSON.stringify(valid)))).status,204);
  assert.equal(JSON.stringify(logs).includes('secret'),false);
  assert(JSON.stringify(logs).includes('https://example.com'));
  assert.equal((await POST(req('invalid'))).status,400);
  assert.equal((await POST(req('{}','text/plain'))).status,415);
  assert.equal((await POST(req('x'.repeat(16385)))).status,413);
  assert.equal(logs.length,1);
});
