import {readFile} from 'node:fs/promises';
import {translateSpanish,targetLocales} from './studio/translations.mjs';
import {hashSource,assertReady} from './studio/content.mjs';
const base=process.env.DIRECTUS_URL,token=process.env.ADMIN_TOKEN;
if(base!=='https://directus-dev-3e70.up.railway.app'||!token)throw new Error('Use the Bull Academy dev CMS and ADMIN_TOKEN.');
async function api(path,method='GET',data){const r=await fetch(base+path,{method,headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(60000)});if(!r.ok)throw new Error('Webinar import '+r.status);return(await r.json()).data;}
const archive=JSON.parse(await readFile('src/data/webinars.json','utf8'));
const current=await api('/items/academy_content?filter[section][_eq]=webinars&limit=-1'),byId=new Map(current.map(row=>[row.id,row]));
const seeds=archive.videos.filter(seed=>{const row=byId.get(seed.id);return !row||row.status==='published'&&!row.body&&!row.value&&!row.image&&/^Webinars · \d+$/.test(row.title)&&row.video===seed.video;});
const values=[...new Set(seeds.map(row=>row.title))];let translated=Object.fromEntries(targetLocales.map(lang=>[lang,{}]));
if(values.length)translated=await translateSpanish(values.map(value=>({key:value,value})),{key:process.env.OPENAI_API_KEY,model:process.env.TRANSLATION_MODEL});
for(const seed of seeds){const {available,...fields}=seed;const row={...fields,status:'published',source_notes:archive.source+' · '+archive.observed_on+'. Crypto Training days confirmed through the official YouTube oEmbed titles, which correct the shifted WordPress captions. '+(available?'YouTube oEmbed returned metadata.':'Original reference returned 403 from YouTube oEmbed; expose a reference link.'),translations:Object.fromEntries(targetLocales.map(lang=>[lang,{title:translated[lang][seed.title],body:'',value:''}])),source_hash:hashSource(seed)};assertReady(row);await api('/items/academy_content'+(byId.has(seed.id)?'/'+seed.id:''),byId.has(seed.id)?'PATCH':'POST',row);}
console.log('Webinars enriched:',seeds.length,'Existing edits preserved:',archive.videos.length-seeds.length);
