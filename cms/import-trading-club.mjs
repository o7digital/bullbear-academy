import {readFile} from 'node:fs/promises';
import {translateSpanish,targetLocales} from './studio/translations.mjs';
import {hashSource,assertReady} from './studio/content.mjs';
const base=process.env.DIRECTUS_URL,token=process.env.ADMIN_TOKEN;
if(base!=='https://directus-dev-3e70.up.railway.app')throw new Error('Bull dev only');
async function api(path,method='GET',data){const r=await fetch(base+path,{method,headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(60000)});if(!r.ok)throw new Error('Club import '+r.status);return(await r.json()).data;}
const archive=JSON.parse(await readFile('src/data/trading-club.json','utf8'));
const current=await api('/items/academy_content?filter[section][_eq]=trading-club&limit=-1');
const byId=new Map(current.map(row=>[row.id,row]));
const seeds=archive.videos.map(row=>({id:row.id,kind:'media',section:'trading-club',title:row.title,body:'',value:'',video:row.video,sort:row.sort,category:row.group==='swing'?'Swing':row.group==='futures'?'Futuros':'Tips',source_notes:'Recovered from the public Trading Club pages on 2026-12-04. Original YouTube reference retained; duplicate embeds removed. '+(row.available?'YouTube oEmbed metadata returned successfully.':'Original reference returns 403 from YouTube oEmbed; expose a reference link, not an inline player.')}));
for(const row of archive.events)seeds.push({id:row.id,kind:'event',section:'trading-club',title:row.group==='swing'?'Swing Trading':'TC: Futuros',body:row.group==='swing'?'Estrategias de Swing Trading':'Trading de Futuros en Vivo',value:row.time,date:row.date,duration:'1 h',category:row.group==='swing'?'Swing':'Futuros',sort:100,url:'https://www.youtube.com/channel/UC9wnSm8oPpYTOJOyTgS3DWA',source_notes:'Historical date, time and one-hour duration transcribed from https://www.bullandbear-academy.com/trading-club/ on 2026-12-04. No timezone is specified in the source.'});
seeds.push({id:'trading-club-identity',kind:'media',section:'trading-club',title:'Trading Club · Identidad',body:'',value:'',image:'/assets/trading-club/identity.webp',sort:-2});
const pending=seeds.filter(seed=>{const row=byId.get(seed.id);return !row||row.kind==='media'&&row.status==='published'&&!row.body&&!row.value&&!row.image&&/^Trading Club · \d+$/.test(row.title)&&row.video===seed.video;});
const unique=[...new Set(pending.flatMap(row=>[row.title,row.body,row.value]).filter(Boolean))];
let translated=Object.fromEntries(targetLocales.map(lang=>[lang,{}]));
for(let start=0;start<unique.length;start+=20){const chunk=unique.slice(start,start+20);const part=await translateSpanish(chunk.map(value=>({key:value,value})),{key:process.env.OPENAI_API_KEY,model:process.env.TRANSLATION_MODEL});for(const lang of targetLocales)Object.assign(translated[lang],part[lang]);console.log('Translated club source fields:',Math.min(start+20,unique.length),'/',unique.length);}
for(const seed of pending){const translations=Object.fromEntries(targetLocales.map(lang=>[lang,Object.fromEntries(['title','body','value'].map(field=>[field,seed[field]?translated[lang][seed[field]]:'']))]));const row={...seed,status:'published',translations,source_hash:hashSource(seed)};assertReady(row);await api('/items/academy_content'+(byId.has(seed.id)?'/'+seed.id:''),byId.has(seed.id)?'PATCH':'POST',row);}
console.log('Club source records added or enriched:',pending.length,'Existing edits preserved:',seeds.length-pending.length);
