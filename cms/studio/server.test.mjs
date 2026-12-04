import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {setTimeout as pause} from 'node:timers/promises';
import Stripe from 'stripe';
import {hashSeoPassword} from './seo-access.mjs';

test('Studio protects content and files; signed Stripe events update a single order',async t=>{
 let editorial={id:'workspace',revision:0,value:{maps:[],social:[]}};
 const orders=new Map();const adminToken='fixture-directus-access-private';
 const cms=createServer(async(req,res)=>{
  let raw='';for await(const c of req)raw+=c;const input=raw?JSON.parse(raw):{};let data;
  if(req.url==='/auth/login'){if(input.password!=='correct'){res.writeHead(401);return res.end('{}');}data={access_token:adminToken,refresh_token:'fixture-refresh-private',expires:900000};}
  else if(req.headers.authorization!=='Bearer '+adminToken&&req.headers.authorization!=='Bearer fixture-commerce-private'){res.writeHead(401);return res.end('{}');}
  else if(req.url.startsWith('/users/me'))data={id:'editor',email:'editor@example.com',first_name:'Editor'};
  else if(req.url.startsWith('/items/academy_editorial')){if(req.method==='PATCH')editorial={...editorial,...input};data=editorial;}
  else if(req.url.startsWith('/items/academy_content'))data=[];
  else if(req.url.startsWith('/items/academy_seo'))data=[];
  else if(req.url.startsWith('/items/academy_orders')){
   if(req.method==='GET'){data=orders.get(req.url.split('/').at(-1));if(!data){res.writeHead(404);return res.end('{}');}}
   else {const id=input.id||req.url.split('/').at(-1);data={...orders.get(id),...input};orders.set(id,data);}
  }else if(req.url==='/auth/logout')data=null;
  else{res.writeHead(404);return res.end('{}');}
  res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({data}));
 });await new Promise(r=>cms.listen(0,'127.0.0.1',r));t.after(()=>cms.close());
 const reservation=createServer();await new Promise(r=>reservation.listen(0,'127.0.0.1',r));const port=reservation.address().port;await new Promise(r=>reservation.close(r));const origin='http://127.0.0.1:'+port;
 const child=spawn(process.execPath,['server.mjs'],{cwd:import.meta.dirname,env:{...process.env,PORT:String(port),NODE_ENV:'test',DIRECTUS_URL:'http://127.0.0.1:'+cms.address().port,STUDIO_ORIGIN:origin,STUDIO_PREVIEW_URL:'https://academy-dev.example.com',STUDIO_SESSION_SECRET:'fixture-studio-session-secret-32-characters',STUDIO_CONTENT_TOKEN:'fixture-commerce-private',SEO_SUPERUSER_EMAIL:'editor@example.com',SEO_PASSWORD_HASH:await hashSeoPassword('fixture-separate-seo-password'),STRIPE_SECRET_KEY:'sk_test_fixture',STRIPE_WEBHOOK_SECRET:'whsec_fixture',STRIPE_CHECKOUT_ENABLED:'false'},stdio:'ignore'});t.after(()=>child.kill());
 for(let attempt=0;attempt<100;attempt++){try{if((await fetch(origin+'/health')).ok)break;}catch{}await pause(30);}
 const post=(path,data,headers={})=>fetch(origin+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin,...headers},body:JSON.stringify(data)});
 assert.equal((await fetch(origin+'/api/content')).status,401);
 assert.equal((await fetch(origin+'/api/editorial')).status,401);
 assert.equal((await fetch(origin+'/api/asset/c7978f50-bc32-4ab1-b8bb-94bdb505bd27')).status,401);
 assert.equal((await post('/api/login',{email:'editor@example.com',password:'correct'},{Origin:'https://attacker.example'})).status,403);
 const login=await post('/api/login',{email:'editor@example.com',password:'correct'});assert.equal(login.status,200);
 const cookie=login.headers.get('set-cookie').split(';')[0];assert.match(login.headers.get('set-cookie'),/HttpOnly/);assert.match(login.headers.get('set-cookie'),/SameSite=Strict/);assert.ok(!cookie.includes(adminToken));assert.ok(!(await login.text()).includes(adminToken));
 assert.equal((await fetch(origin+'/api/editorial',{headers:{Cookie:cookie}})).status,200);
 assert.equal((await post('/api/editorial/map',{}, {Cookie:cookie,Origin:'https://attacker.example'})).status,403);
 const saved=await post('/api/editorial/map',{root:'root',title:'Private plan',nodes:[{id:'root',x:10,y:20,title:'Academy'}],edges:[]},{Cookie:cookie});assert.equal(saved.status,200);assert.equal((await saved.json()).map.revision,1);
 const reload=await fetch(origin+'/api/editorial',{headers:{Cookie:cookie}});assert.equal((await reload.json()).maps[0].title,'Private plan');
 const editionResponse=await post('/api/editorial/newsletter',{title:'Academy edition',subject:'B&B News',preheader:'Editorial selection',body:'A private draft.',period:'2026-12',articleIds:[]},{Cookie:cookie});assert.equal(editionResponse.status,200);const edition=(await editionResponse.json()).newsletter;
 const editionPreview=await fetch(origin+'/api/editorial/newsletter/preview?id='+edition.id,{headers:{Cookie:cookie}});assert.equal(editionPreview.status,200);assert.match(editionPreview.headers.get('content-type'),/text\/html/);assert.match(editionPreview.headers.get('content-security-policy'),/img-src https:\/\/academy-dev\.example\.com/);assert.match(editionPreview.headers.get('content-security-policy'),/frame-ancestors 'self'/);assert.equal(editionPreview.headers.get('x-frame-options'),'SAMEORIGIN');
 const session=await fetch(origin+'/api/session',{headers:{Cookie:cookie}});assert.equal(session.status,200);const text=await session.text();assert.ok(!text.includes('private'));assert.equal((await fetch(origin+'/api/content',{headers:{Cookie:cookie}})).status,200);
 assert.equal((await fetch(origin+'/api/content',{headers:{Cookie:cookie.replace(/.$/,'!')}})).status,401);
 assert.equal((await fetch(origin+'/api/preview?page=/',{headers:{}})).status,401);
 assert.equal((await fetch(origin+'/api/preview?page=https://attacker.example/',{headers:{Cookie:cookie}})).status,400);
 assert.equal((await fetch(origin+'/api/seo',{headers:{Cookie:cookie}})).status,403);
 assert.equal((await post('/api/seo',{section:'inicio',title:'Bypass',body:'Bypass'},{Cookie:cookie})).status,403);
 assert.equal((await post('/api/seo/unlock',{password:'wrong'},{Cookie:cookie})).status,403);
 const unlock=await post('/api/seo/unlock',{password:'fixture-separate-seo-password'},{Cookie:cookie});assert.equal(unlock.status,200);
 const seoCookie=unlock.headers.get('set-cookie').split(';')[0];assert.equal((await fetch(origin+'/api/seo',{headers:{Cookie:seoCookie}})).status,200);
 assert.equal((await fetch(origin+'/api/seo',{headers:{Cookie:cookie}})).status,403);
 assert.equal((await post('/api/seo/lock',{}, {Cookie:seoCookie})).status,200);
 assert.equal((await fetch(origin+'/api/seo',{headers:{Cookie:seoCookie}})).status,403);
 assert.equal((await post('/api/publish',{}, {Cookie:cookie,Origin:'https://attacker.example'})).status,403);
 assert.equal((await fetch(origin+'/server.mjs')).status,404);
 assert.equal((await fetch(origin+'/commerce/status')).status,200);
 assert.equal((await post('/commerce/checkout',{course:'course-1',amount:1},{Origin:'https://academy-dev.example.com'})).status,503);
 assert.equal((await post('/commerce/checkout',{course:'course-1'},{Origin:'https://attacker.example'})).status,403);
 const stripe=new Stripe('sk_test_fixture');
 async function webhook(id,type,status){const payload=JSON.stringify({id,object:'event',livemode:false,type,data:{object:{id:'cs_test_order1',metadata:{course_id:'course-1',course_title:'Forex'},amount_total:1590000,currency:'mxn',payment_status:status,customer_details:{email:'buyer@example.com'}}}});const signature=stripe.webhooks.generateTestHeaderString({payload,secret:'whsec_fixture'});return fetch(origin+'/commerce/webhook',{method:'POST',headers:{'Content-Type':'application/json','Stripe-Signature':signature},body:payload});}
 assert.equal((await post('/commerce/webhook',{type:'checkout.session.completed'})).status,400);
 assert.equal((await webhook('evt_one','checkout.session.completed','paid')).status,200);
 assert.equal((await webhook('evt_one','checkout.session.completed','paid')).status,200);
 assert.equal(orders.size,1);assert.equal(orders.get('cs_test_order1').amount,1590000);assert.equal(orders.get('cs_test_order1').payment_status,'paid');
 assert.equal((await webhook('evt_late','checkout.session.async_payment_failed','unpaid')).status,200);assert.equal(orders.get('cs_test_order1').payment_status,'paid');
 const livePayload=JSON.stringify({id:'evt_live',livemode:true,type:'checkout.session.completed',data:{object:{}}});const liveSignature=stripe.webhooks.generateTestHeaderString({payload:livePayload,secret:'whsec_fixture'});assert.equal((await fetch(origin+'/commerce/webhook',{method:'POST',headers:{'Stripe-Signature':liveSignature},body:livePayload})).status,400);
});
