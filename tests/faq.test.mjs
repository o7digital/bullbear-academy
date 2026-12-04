import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const faq=JSON.parse(await readFile(new URL('../src/data/faq.json',import.meta.url)));
const clean=text=>text.replace(/\s+/gu,' ').replace(/\s+([.,;:!?])/g,'$1').trim();
test('all fourteen original questions survive the migration, with complete answers and a real enrollment path',()=>{
 const original=[];
 for(const line of faq.originalBody.split(/\n\s*\n/u)[1].split('\n')){
  if(/[?？]$/u.test(line.trim()))original.push({title:line.trim(),lines:[]});else original.at(-1)?.lines.push(line);
 }
 assert.equal(faq.questions.length,14);assert.equal(new Set(faq.questions.map(row=>row.id)).size,14);
 for(const[row,index]of faq.questions.map((row,index)=>[row,index])){assert.equal(row.title,original[index].title);assert.ok(row.group);assert.doesNotMatch(row.body,/\[wpforms/u);if(row.id!=='faq-purchase')assert.equal(clean(row.body),clean(original[index].lines.join(' ')));}
 assert.match(faq.questions.find(row=>row.id==='faq-purchase').body,/formulario de contacto/);
});
test('every question keeps seven complete translations and the original refund percentages and time windows',()=>{
 for(const row of faq.questions)for(const lang of ['en','ru','zh','de','it','fr','pt']){assert.ok(row.translations[lang]?.title.trim());assert.ok(row.translations[lang]?.body.trim());}
 const refunds=faq.questions.find(row=>row.id==='faq-refunds');
 for(const body of [refunds.body,...Object.values(refunds.translations).map(row=>row.body)])assert.deepEqual(body.match(/\d+/g),['40','40','30','50']);
});
