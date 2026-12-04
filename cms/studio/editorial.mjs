import {randomUUID} from 'node:crypto';
import {newsletterInput,renderNewsletter,newsletterArticle} from './campaigns.mjs';
const fail=(message,status=400)=>Object.assign(new Error(message),{status});
const text=(value,max=200)=>String(value??'').trim().slice(0,max);
const colors=new Set(['blue','coffee','green','rose']);
const finite=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max;
export function validateMap(input,current){
 if(!input||input.id!==undefined&&(typeof input.id!=='string'||!/^[-\w]{1,100}$/.test(input.id))||!Array.isArray(input.nodes)||!Array.isArray(input.edges)||input.nodes.length<1||input.nodes.length>150||input.edges.length>400)throw fail('La tarjeta necesita entre 1 y 150 ideas.');
 if(current&&input.revision!==current.revision)throw fail('Otra persona guardó esta tarjeta. Recarga antes de continuar.',409);
 const ids=new Set();const nodes=input.nodes.map(n=>{if(typeof n.id!=='string'||!/^[-\w]{1,100}$/.test(n.id)||ids.has(n.id)||!finite(n.x,2400)||!finite(n.y,1600))throw fail('Idea o posición inválida.');ids.add(n.id);return {id:text(n.id,100),title:text(n.title,150)||'Nueva idea',notes:text(n.notes,12000),color:colors.has(n.color)?n.color:'blue',x:n.x,y:n.y,article:text(n.article,100),social:text(n.social,100)};});
 if(!ids.has(input.root))throw fail('Falta la idea central.');
 const edgeIds=new Set();const edges=input.edges.map(e=>{if(typeof e.id!=='string'||!/^[-\w]{1,100}$/.test(e.id)||edgeIds.has(e.id)||!ids.has(e.from)||!ids.has(e.to)||e.from===e.to)throw fail('Conexión inválida.');edgeIds.add(e.id);return {id:text(e.id,100),from:e.from,to:e.to,label:text(e.label,100)};});
 const strokes=input.strokes||[];if(!Array.isArray(strokes)||strokes.length>100||strokes.some(s=>typeof s.id!=='string'||!/^[-\w]{1,100}$/.test(s.id)||!Array.isArray(s.points)||s.points.length<2||s.points.length>3000||s.points.some(p=>!finite(p.x,2400)||!finite(p.y,1600)))||new Set(strokes.map(s=>s.id)).size!==strokes.length)throw fail('Trazo inválido.');
 return {id:current?.id||input.id||randomUUID(),strokes:strokes.map(s=>({id:text(s.id,100),points:s.points.map(p=>({x:p.x,y:p.y}))})),revision:(current?.revision||0)+1,title:text(input.title,150)||'Plan editorial',root:input.root,nodes,edges,updated:new Date().toISOString()};
}
export function publicWorkspace(value,canManage=false){return {maps:value.maps||[],social:value.social||[],drafts:value.drafts||[],newsletters:value.newsletters||[],buffer:{connected:Boolean(value.buffer),organization:value.buffer?.organization||null,channels:value.buffer?.channels||[],canManage}};}
export async function bufferQuery(key,query,{fetcher=fetch}={}){
 let response;try{response=await fetcher('https://api.buffer.com',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({query}),signal:AbortSignal.timeout(20000)});}catch{throw fail('Buffer no confirmó la respuesta. Revisa tu cuenta antes de repetir.',502);}
 if(!response.ok)throw fail('Buffer no aceptó la solicitud. Revisa la conexión y los permisos.',502);
 const result=await response.json();if(result.errors?.length||!result.data)throw fail('Buffer no aceptó la operación. Revisa los permisos de la cuenta.',502);return result.data;
}
export async function discoverBuffer(key,organizationId,query=bufferQuery){
 if(!key||key.length>1000)throw fail('Introduce una clave de Buffer válida.');
 const account=await query(key,'query { account { organizations { id name } } }');const organizations=account.account?.organizations||[];
 if(!organizationId)return {organizations};
 const organization=organizations.find(o=>o.id===organizationId);if(!organization)throw fail('Selecciona una organización de esta cuenta.');
 const result=await query(key,`query { channels(input: { organizationId: ${JSON.stringify(organizationId)} }) { id name displayName service } }`);
 return {organizations,organization,channels:result.channels||[]};
}
export async function sendBufferDraft(social,connection,{unseal,query=bufferQuery,save}){
 if(['sending','uncertain','sent'].includes(social.status))throw fail('Este envío ya fue iniciado. Revisa su estado en Buffer antes de repetir.',409);
 if(!connection?.channels?.some(c=>c.id===social.channelId))throw fail('El canal no pertenece a la conexión de Bull Academy.');
 const {key}=unseal(connection.secret);social.status='sending';social.updated=new Date().toISOString();await save();
 try{
 const result=await query(key,`mutation { createPost(input: { channelId: ${JSON.stringify(social.channelId)}, text: ${JSON.stringify(social.body)}, schedulingType: automatic, mode: addToQueue, saveToDraft: true }) { ... on PostActionSuccess { post { id channelId text status dueAt } } ... on MutationError { message } } }`);
 if(!result.createPost?.post?.id)throw fail('Buffer no confirmó la creación del borrador. Revisa tu cuenta.',502);
 social.remoteId=result.createPost.post.id;social.status='sent';social.updated=new Date().toISOString();await save();return social;
 }catch(error){social.status='uncertain';social.updated=new Date().toISOString();await save();throw error;}
}
export function createEditorial({load,save,owner,seal,unseal,query=bufferQuery,articles=async()=>[],resolveCover,writeArticle,website='https://bullbear-academy-dev.vercel.app'}){
 return async(path,method,input,auth)=>{
 const stored=await load(auth),value=stored.value||{maps:[],social:[]};value.maps||=[];value.social||=[];value.drafts||=[];value.newsletters||=[];
 const persist=()=>save(auth,{value,revision:(stored.revision||0)+1,updated:new Date().toISOString()});
 if(path==='/api/editorial'&&method==='GET')return publicWorkspace(value,await owner(auth));
 if(path==='/api/editorial/access'&&method==='GET')return {enabled:true,status:'STUDIO',canManage:false,contactEmail:'contacto@bullandbear-academy.com'};
 if(path==='/api/editorial/maps'&&method==='GET')return {maps:value.maps.map(m=>({...m,strokes:m.strokes||[]}))};
 if(path==='/api/editorial/drafts'&&method==='GET')return {drafts:value.drafts};
 if(path==='/api/editorial/newsletter/render'&&method==='GET'){const edition=value.newsletters.find(n=>n.id===input.id);if(!edition)throw fail('Edición no encontrada.',404);const rows=await articles(auth),covers=resolveCover?Object.fromEntries(await Promise.all(rows.filter(r=>edition.articleIds.includes(r.id)).map(async row=>[row.id,await resolveCover(auth,row)]))):{};return renderNewsletter(edition,rows,website,covers);}
 if(method!=='POST')throw fail('Ruta no disponible.',404);
 if(path==='/api/editorial/maps'){
 const current=value.maps.find(m=>m.id===input.id);if((current?.revision||0)!==input.revision)throw fail('El mapa cambió en otra sesión. Recarga antes de guardar.',409);if(!current&&value.maps.length>=50)throw fail('El espacio admite hasta 50 mapas.');const next=validateMap(input,current);value.maps=[next,...value.maps.filter(m=>m.id!==next.id)];await persist();return next;
 }
 if(path==='/api/editorial/maps/delete'){const current=value.maps.find(m=>m.id===input.id);if(!current||current.revision!==input.revision)throw fail('Recarga el mapa antes de eliminarlo.',409);value.maps=value.maps.filter(m=>m.id!==input.id);await persist();return {ok:true};}
 if(path==='/api/editorial/drafts'||path==='/api/editorial/drafts/prepare'){
 const current=value.drafts.find(d=>d.id===input.id);if(current&&path.endsWith('/prepare'))return current;
 if(current&&current.revision!==input.revision)throw fail('El borrador cambió. Recarga antes de guardar.',409);
 if(!input.id||typeof input.id!=='string'||!/^[-\w]{1,100}$/.test(input.id)||!['article','social'].includes(input.kind)||typeof input.title!=='string'||!input.title.trim()||input.title.length>150||typeof input.body!=='string'||!input.body.trim()||input.body.length>30000||typeof input.author!=='string'||!input.author.trim()||input.author.length>150)throw fail('Revisa el borrador editorial.');
 if(!current&&value.drafts.length>=200)throw fail('El espacio admite hasta 200 borradores.');
 const linked=path.endsWith('/prepare')?(await articles(auth)).find(a=>a.id===input.id&&a.kind==='article'):undefined;const next={id:input.id,revision:(current?.revision||0)+1,kind:input.kind,title:linked?.title||input.title.trim(),body:linked?.body||input.body.trim(),author:input.author.trim(),contentId:current?.contentId||linked?.id||'',newsletterId:current?.newsletterId||'',socialId:current?.socialId||''};value.drafts=[next,...value.drafts.filter(d=>d.id!==next.id)];await persist();return next;
 }
 if(path==='/api/editorial/drafts/delete'){const current=value.drafts.find(d=>d.id===input.id);if(!current||current.revision!==input.revision)throw fail('Recarga el borrador antes de eliminarlo.',409);value.drafts=value.drafts.filter(d=>d.id!==input.id);await persist();return {ok:true};}
 if(path==='/api/editorial/drafts/use'){
 const draft=value.drafts.find(d=>d.id===input.id);if(!draft||draft.revision!==input.revision)throw fail('Recarga el borrador antes de continuar.',409);const rows=await articles(auth);
 if(input.channel==='article'){let row=rows.find(a=>a.id===(draft.contentId||draft.id)||a.slug==='historia-'+draft.id);if(!row){if(!writeArticle)throw fail('Publicación no disponible.',503);row=await writeArticle(auth,{kind:'article',section:'noticias',slug:'historia-'+draft.id,title:draft.title,body:draft.body,value:draft.body.slice(0,240),category:'B&B News',status:'draft',sort:0});}draft.contentId=row.id;await persist();return {article:row};}
 if(input.channel==='newsletter'){if(draft.body.length>8000)throw fail('Divide este borrador en una introducción de hasta 8000 caracteres.');let edition=value.newsletters.find(n=>n.id===draft.newsletterId);if(!edition){edition={id:randomUUID(),revision:1,title:draft.title,subject:draft.title,preheader:'',body:draft.body.slice(0,8000),period:new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit'}).format(new Date()),articleIds:rows.some(a=>a.id===draft.contentId&&a.status==='published')?[draft.contentId]:[],publicArticleId:'',updated:new Date().toISOString()};value.newsletters.unshift(edition);draft.newsletterId=edition.id;await persist();}return {newsletter:edition};}
 if(input.channel==='social'){if(draft.body.length>5000)throw fail('Prepara una versión de hasta 5000 caracteres para redes.');let social=value.social.find(s=>s.id===draft.socialId);if(!social){social={id:randomUUID(),revision:1,title:draft.title,body:draft.body.slice(0,5000),article:draft.contentId||'',channelId:'',status:'draft',updated:new Date().toISOString()};value.social.unshift(social);draft.socialId=social.id;await persist();}return {social};}
 throw fail('Canal no disponible.');
 }
 if(path==='/api/editorial/newsletter'){
 const current=input.id?value.newsletters.find(n=>n.id===input.id):undefined;if(input.id&&!current)throw fail('Edición no encontrada.',404);if(!current&&value.newsletters.length>=200)throw fail('El espacio admite hasta 200 ediciones.');const next=newsletterInput(input,current);next.id||=randomUUID();value.newsletters=[next,...value.newsletters.filter(n=>n.id!==next.id)];await persist();return {newsletter:next};
 }
 if(path==='/api/editorial/newsletter/publish'){
 const edition=value.newsletters.find(n=>n.id===input.id);if(!edition||edition.revision!==input.revision)throw fail('Recarga la edición antes de publicarla.',409);if(!writeArticle)throw fail('Publicación no disponible.',503);const rows=await articles(auth),current=rows.find(a=>a.id===edition.publicArticleId||a.slug==='edicion-'+edition.id),source=newsletterArticle(edition,rows);if(current)source.slug=current.slug;const row=await writeArticle(auth,source,current);edition.publicArticleId=row.id;edition.revision++;edition.updated=new Date().toISOString();await persist();return {newsletter:edition,article:row};
 }
 if(path==='/api/editorial/map'){
 const current=input.id?value.maps.find(m=>m.id===input.id):null;if(input.id&&!current)throw fail('Tarjeta no encontrada.',404);
 if(!current&&value.maps.length>=50)throw fail('El espacio admite hasta 50 tarjetas.');
 const map=validateMap(input,current);if(current)value.maps[value.maps.indexOf(current)]=map;else value.maps.push(map);await persist();return {map};
 }
 if(path==='/api/editorial/map/delete'){const current=value.maps.find(m=>m.id===input.id);if(!current||current.revision!==input.revision)throw fail('Recarga la tarjeta antes de eliminarla.',409);value.maps=value.maps.filter(m=>m.id!==input.id);await persist();return {ok:true};}
 if(path==='/api/editorial/social'){
 let social=input.id?value.social.find(s=>s.id===input.id):null;if(input.id&&!social)throw fail('Borrador no encontrado.',404);
 if(social&&social.revision!==input.revision)throw fail('El borrador cambió. Recarga antes de guardar.',409);
 if(social&&social.status!=='draft')throw fail('Conservamos el envío anterior. Crea otro borrador para una nueva publicación.',409);
 if(!text(input.body,5001)||String(input.body).length>5000)throw fail('Escribe un texto de hasta 5000 caracteres.');
 if(!social&&value.social.length>=300)throw fail('El espacio admite hasta 300 borradores.');
 const next={id:social?.id||randomUUID(),revision:(social?.revision||0)+1,title:text(input.title,150)||'Borrador social',body:text(input.body,5000),article:text(input.article,100),channelId:text(input.channelId,150),status:'draft',updated:new Date().toISOString()};
 if(social)value.social[value.social.indexOf(social)]=next;else value.social.push(next);await persist();return {social:next};
 }
 if(path==='/api/editorial/buffer/send'){
 if(!value.buffer)throw fail('Conecta la cuenta de Bull Academy en Buffer.');const social=value.social.find(s=>s.id===input.id);
 if(!social)throw fail('Borrador no encontrado.',404);if(social.revision!==input.revision)throw fail('Recarga el borrador antes de enviarlo.',409);
 await sendBufferDraft(social,value.buffer,{unseal,query,save:persist});return {social};
 }
 if(!await owner(auth))throw fail('Solo el responsable de la cuenta puede configurar Buffer.',403);
 if(path==='/api/editorial/buffer/discover')return discoverBuffer(input.key,input.organizationId,query);
 if(path==='/api/editorial/buffer/connect'){
 const result=await discoverBuffer(input.key,input.organizationId,query);if(!Array.isArray(input.channelIds)||!input.channelIds.length)throw fail('Selecciona al menos un canal de Bull Academy.');
 const channels=result.channels.filter(c=>input.channelIds.includes(c.id));if(channels.length!==new Set(input.channelIds).size)throw fail('Canal inválido.');
 value.buffer={secret:seal({key:input.key}),organization:result.organization,channels};await persist();return {buffer:publicWorkspace(value,true).buffer};
 }
 if(path==='/api/editorial/buffer/disconnect'){delete value.buffer;await persist();return {ok:true};}
 throw fail('Ruta no disponible.',404);
 };
}
