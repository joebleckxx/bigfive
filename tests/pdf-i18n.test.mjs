import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
import React from 'react';

// Render real translated reports, not a reconstruction of the layout rules.
test('all 112 translated reports fit three A4 pages and keep text inside their cards', async () => {
  const renderer = await import('@react-pdf/renderer');
  const imports = {
    react: React,
    '@/lib/brand': {BRAND: {name: 'tellmejoe.'}},
    './font-metrics.json': JSON.parse(readFileSync('app/components/pdf/font-metrics.json', 'utf8')),
    '@react-pdf/renderer': renderer,
  };
  const code = ts.transpileModule(readFileSync('app/components/pdf/personality-report.tsx', 'utf8'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2022, esModuleInterop: true},
  }).outputText;
  const exports = {};
  vm.runInNewContext(code, {exports, require: name => {assert(name in imports, name); return imports[name];}});
  renderer.Font.register({family: 'ReportSans', fonts: [
    {src: path.resolve('public/fonts/LiberationSans-Regular.ttf'), fontWeight: 400},
    {src: path.resolve('public/fonts/LiberationSans-Bold.ttf'), fontWeight: 700},
    {src: path.resolve('public/fonts/LiberationSans-Italic.ttf'), fontStyle: 'italic'},
  ]});
  const flattenText = node => node.type === 'TEXT_INSTANCE' ? node.value : (node.children ?? []).map(flattenText).join('');
  const normalize = value => value.replace(/\s+/g, '');
  for (const locale of ['en','pl','es','de','fr','pt','sv']) {
    const m = JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'));
    for (const [id, profile] of Object.entries(m.Profiles)) {
      const context = `${locale}/${id}`;
      const data = {
        dateISO: '2026-12-25', typeName: m.Types[id].name, typeDescription: m.Types[id].desc,
        avatarUrl: path.resolve(`public/avatars/ghosts/avatar-${id.slice(1)}.png`),
        traitsTitle: m.Result.bigFive.title, disclaimer: m.Result.pdf.disclaimer,
        profileSections: Object.entries(profile).map(([key, lines]) => ({key, lines, title: m.Result.profileSections[key]})),
        bigFive: ['S','E','O','C','A'].map((key,i) => ({key, value: [75,55,35,60,70][i], label: m.Result.traits[key],
          leftPole: m.Result.bigFive.poles[key].left, rightPole: m.Result.bigFive.poles[key].right})),
      };
      let layout;
      const document = React.cloneElement(exports.PersonalityReportPDF({data}), {
        onRender: result => {layout = result._INTERNAL__LAYOUT__DATA_;},
      });
      const stream = await renderer.pdf(document).toBuffer();
      for await (const chunk of stream) assert(chunk.length);
      assert.equal(layout.children.length, 3, context);
      for (const page of layout.children) {
        assert(Math.abs(page.box.width - 595.28) < 0.1, `${context}: A4 width`);
        assert(Math.abs(page.box.height - 841.89) < 0.1, `${context}: A4 height`);
        function check(node, x=0, y=0, card=null) {
          const box=node.box;
          if(box) {x += box.left; y += box.top;}
          if(node.type === 'VIEW' && node.style?.backgroundColor === '#191829')card={x,y,width:box.width,height:box.height};
          if(node.type === 'TEXT' && box) {
            assert(y >= 10 && y + box.height <= 832, `${context}: text outside page: ${flattenText(node)}`);
            if(card) {
              assert(y >= card.y && y + box.height <= card.y + card.height + 1, `${context}: text outside card: ${flattenText(node)}`);
              assert(x >= card.x && x + box.width <= card.x + card.width + 1, `${context}: text too wide`);
            }
          }
          // Text spans and SVG paths use their own coordinate systems.
          if(!['TEXT','SVG'].includes(node.type)) for(const child of node.children ?? [])check(child,x,y,card);
        }
        check(page);
      }
      for (const [key, lines] of Object.entries(profile)) {
        const page = ['core','daily'].includes(key) ? 0 : 1;
        assert(normalize(flattenText(layout.children[page])).includes(normalize(lines.join(' '))), `${context}: missing ${key}`);
      }
    }
  }
});
