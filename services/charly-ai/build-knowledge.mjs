import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {parse} from 'parse5';
const base='https://bullbear-academy-dev.vercel.app';
const snapshot=JSON.parse(await readFile('src/data/cms.generated.json','utf8'));
const plain=node=>{if(['script','style','dialog'].includes(node.tagName))return '';if(node.nodeName==='#text')return node.value||'';return (node.childNodes||[]).map(plain).join(' ');};
function main(node){if(node.tagName==='main')return node;for(const child of node.childNodes||[]){const result=main(child);if(result)return result;}}
const documents=[];
async function scan(dir,relative=''){for(const file of await readdir(dir,{withFileTypes:true})){if(file.isDirectory()){if(!relative&&['en','fr','de','it','pt','ru','zh','_astro','assets','_cms'].includes(file.name))continue;await scan(dir+'/'+file.name,relative+'/'+file.name);}else if(file.name==='index.html'){const content=plain(main(parse(await readFile(dir+'/index.html','utf8')))||{}).replace(/\s+/g,' ').trim();if(content)documents.push({id:'page:'+relative,title:'Bull & Bear Academy '+(relative||'Inicio'),source:base+(relative||'')+'/',content,metadata:{kind:'page',locale:'es',section:relative||'inicio'}});}}}
await scan('dist');
const allowed={courses:['course','cursos'],events:['event'],webinars:['media','webinars'],mentors:['mentor'],news:['article']};const fields=['id','title','body','date','end_date','start_time','end_time','timezone','location','category','duration','source_price','currency','url','video','slug','period'];
const catalog={};for(const [key,[kind,section]]of Object.entries(allowed))catalog[key]=snapshot.records.filter(row=>row.kind===kind&&(!section||row.section===section)).map(row=>Object.fromEntries(fields.filter(field=>row[field]).map(field=>[field,row[field]])));
const payload={schemaVersion:1,clientCode:'bullbear',documents,catalog};const revision=createHash('sha256').update(JSON.stringify(payload)).digest('hex');const manifest={...payload,revision,publishedAt:new Date().toISOString()};
await mkdir('services/charly-ai/knowledge',{recursive:true});await writeFile('services/charly-ai/knowledge/manifest.json',JSON.stringify(manifest));await writeFile('dist/charly-knowledge.json',JSON.stringify(manifest));await writeFile('services/charly-ai/knowledge/system.txt',await readFile('services/charly-ai/system.txt'));
console.log('Charly 3.6 knowledge:',documents.length,'pages;',catalog.courses.length,'courses;',catalog.events.length,'events;',catalog.webinars.length,'webinars.');
