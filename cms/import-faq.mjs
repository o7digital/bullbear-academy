import {readFile} from 'node:fs/promises';
import {hashSource,assertReady,validateRecord} from './studio/content.mjs';
const base=process.env.DIRECTUS_URL,token=process.env.ADMIN_TOKEN;
if(base!=='https://directus-dev-3e70.up.railway.app'||!token)throw Error('Use Bull dev only.');
async function api(path,method='GET',body){const response=await fetch(base+path,{method,headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(60000)});if(!response.ok)throw Error('FAQ import '+response.status);return(await response.json()).data;}
const source=JSON.parse(await readFile('src/data/faq.json','utf8'));
const existing=await api('/items/academy_content?fields=id,body&limit=-1');
if(existing.find(row=>row.id===source.originalId)?.body!==source.originalBody)throw Error('The original FAQ was edited after extraction. Reconcile its current contents before importing.');
for(const seed of source.questions){
 if(existing.some(row=>row.id===seed.id)){console.log('Existing FAQ preserved:',seed.id);continue;}
 const {group,id,translations,...fields}=seed;
 const row={...fields,id,translations,status:'published',source_hash:hashSource(seed),source_notes:source.source+' · Original FAQ split into individually editable questions. Purchase instructions use the current catalog and contact form.'};
 validateRecord({...fields,status:'published'});assertReady(row);
 await api('/items/academy_content','POST',row);console.log('FAQ published:',id);
}
