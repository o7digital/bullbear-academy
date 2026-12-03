import test from 'node:test';
import assert from 'node:assert/strict';
import {parse} from 'parse5';
import {annotatePreview,previewDocument,previewPath,assetPath,proxyCss} from './preview.mjs';
import {createSeoAccess,hashSeoPassword} from './seo-access.mjs';
import {saveSeo,validateSeo} from './seo.mjs';
import {locales} from './content.mjs';

test('visual preview binds adjacent translated expressions without consuming their neighbours',()=>{
 const target=id=>({collection:'academy_content',id,field:'value'});
 const html=annotatePreview('<h1>Aprende.<br>Opera.<br><em>Crece.</em></h1><p>Hola, comunidad.</p>',{texts:[{value:'Aprende.',target:target('one')},{value:'Opera.',target:target('two')},{value:'Crece.',target:target('three')} ]});
 assert.equal((html.match(/data-studio-text=/g)||[]).length,3);assert.match(html,/Hola, comunidad/);assert.match(html,/<em data-studio-text=/);
});
test('visual preview removes active content and restricts fetching to fixed site paths',()=>{
 for(const path of ['https://evil.test/','//evil.test/','/api/login','/../server.mjs','/tienda/producto/../../'])assert.throws(()=>previewPath(path));
 for(const path of ['/server.mjs','/assets/../secret.css','https://evil.test/a.css'])assert.throws(()=>assetPath(path));
 assert.equal(previewPath('/tienda/producto/forex-para-todos/'),'/tienda/producto/forex-para-todos/');
 const page='/',site='https://academy.example',origin='https://studio.example';
 const html=previewDocument({page,html:'<head><script>alert(1)</script><link rel="stylesheet" href="/assets/fonts.css"></head><body onload="alert(1)"><div data-studio-video="{&quot;collection&quot;:&quot;academy_content&quot;,&quot;id&quot;:&quot;video-one&quot;}"><iframe src="https://youtube.com"></iframe></div><a href="javascript:alert(1)">Bad</a><img src="/assets/hero.webp" onerror="alert(1)"></body>'},page,site,{assetOrigin:origin});
 assert.doesNotMatch(html,/<script|<iframe|onload=|onerror=|javascript:/);assert.match(html,/bull-preview/);assert.match(html,/api\/preview-asset/);
 const doc=parse(html);const find=node=>node.tagName==='img'&&node.attrs.some(a=>a.name==='data-studio-image')?node:(node.childNodes||[]).map(find).find(Boolean);
 const poster=find(doc);assert.equal(JSON.parse(poster.attrs.find(a=>a.name==='data-studio-image').value).id,'video-one');
 assert.match(proxyCss('a{src:url(./font.woff2)}','/assets/fonts.css',site,origin),/api\/preview-asset/);
});
test('SEO grant requires an eligible account and dedicated password, expires, and cannot cross sessions',async()=>{
 let now=1000;const password='fixture-seo-password-only',access=createSeoAccess({passwordHash:await hashSeoPassword(password),now:()=>now,ttl:1000}),session={userId:'owner',sessionId:'one'};
 await assert.rejects(()=>access.unlock(session,password,{eligible:false,ip:'ip'}),{status:403});
 await assert.rejects(()=>access.unlock(session,'wrong',{eligible:true,ip:'ip'}),{status:403});
 assert.equal(access.status(session,true).unlocked,false);
 await access.unlock(session,password,{eligible:true,ip:'ip'});assert.equal(access.status(session,true).unlocked,true);
 assert.equal(access.status({...session,sessionId:'two'},true).unlocked,false);assert.equal(access.status({...session,userId:'other'},true).unlocked,false);
 assert.equal(access.status(session,false).unlocked,false);now+=1001;assert.equal(access.status(session,true).unlocked,false);
 await access.unlock(session,password,{eligible:true,ip:'ip'});access.lock(session);assert.equal(access.status(session,true).unlocked,false);
});
test('SEO saves complete translations and rejects invalid input or failed translation',async()=>{
 const input={section:'inicio',title:'Bull Academy',body:'Formación con criterio.'};
 const translated=Object.fromEntries(locales.filter(l=>l!=='es').map(l=>[l,{title:'Bull Academy',body:'A considered education.',value:''}]));
 const row=await saveSeo(input,null,async()=>translated);assert.equal(Object.keys(row.translations).length,7);assert.ok(row.source_hash);
 await saveSeo(input,row,()=>{throw Error('Unchanged content must not translate again.');});
 await assert.rejects(()=>saveSeo({...input,title:'Changed'},row,async()=>{throw Error('Translation unavailable');}),/Translation unavailable/);
 assert.throws(()=>validateSeo({...input,translations:{}},null),/inválido/);assert.throws(()=>validateSeo({...input,title:'<script>'},null));
});
