import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {parsePrivacyNotice} from '../src/lib/privacy.mjs';
const source=JSON.parse(await readFile(new URL('../cms/source-content.json',import.meta.url)));
const normalize=value=>value.replace(/\s+/gu,' ').trim();
const flatten=notice=>[...notice.preamble.map(block=>block.text),...notice.sections.flatMap(section=>[section.title,...section.blocks.map(block=>block.text)])].join(' ');

test('the redesigned notice preserves every legal word, list item and subsection from the imported source',()=>{
 const body=source.pages.find(row=>row.section==='privacidad').body;
 const parsed=parsePrivacyNotice(body);
 const expected=body.split(/\r?\n/u).map(normalize).filter(Boolean).slice(3).join(' ');
 assert.equal(flatten(parsed),expected);
 assert.equal(parsed.sections.length,5);
 assert.ok(parsed.sections[4].title.includes('ARCO (ACCESO, RECTIFICACIÓN, CANCELACIÓN Y OPOSICIÓN)'));
 assert.equal(parsed.sections[2].blocks.filter(block=>block.kind==='heading').length,3);
});

test('an editor can replace the imported notice with unstructured copy without losing text',()=>{
 const body='Un aviso actualizado.\n\nPrimer párrafo.\nSegundo párrafo con derechos y contacto.';
 const parsed=parsePrivacyNotice(body);
 assert.equal(normalize(flatten(parsed)),normalize(body));
 assert.equal(parsed.sections.length,0);
});

test('Chinese headings are structured without relying on letter casing',()=>{
 const headings=['我们收集的个人数据','数据控制方的身份和地址','个人数据处理的目的','限制使用或披露您的个人数据的选项和方式','行使您的 ARCO 权利（访问、更正、取消和反对）的方式'];
 const body=['隐私声明',headings[0],'隐私声明','法律内容。',...headings.flatMap(heading=>[heading,'银行信息：银行间 CLABE 号码以及与您相关的其他联系信息和 ARCO 权利。'])].join('\n');
 const parsed=parsePrivacyNotice(body);
 assert.deepEqual(parsed.sections.map(section=>section.title),headings);
 assert.equal(normalize(flatten(parsed)),normalize(body.split('\n').slice(3).join(' ')));
});
