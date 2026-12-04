import {randomUUID} from 'node:crypto';
const fail=(message,status=400)=>Object.assign(new Error(message),{status});
const text=(value,max=200)=>String(value??'').trim().slice(0,max);
const colors=new Set(['blue','coffee','green','rose']);
const finite=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max;
export function validateMap(input,current){
 if(!input||!Array.isArray(input.nodes)||!Array.isArray(input.edges)||input.nodes.length<1||input.nodes.length>150||input.edges.length>400)throw fail('La tarjeta necesita entre 1 y 150 ideas.');
 if(current&&input.revision!==current.revision)throw fail('Otra persona guardó esta tarjeta. Recarga antes de continuar.',409);
 const ids=new Set();const nodes=input.nodes.map(n=>{if(typeof n.id!=='string'||n.id.length>100||!n.id||ids.has(n.id)||!finite(n.x,2400)||!finite(n.y,1600))throw fail('Idea o posición inválida.');ids.add(n.id);return {id:text(n.id,100),title:text(n.title,150)||'Nueva idea',notes:text(n.notes,12000),color:colors.has(n.color)?n.color:'blue',x:n.x,y:n.y,article:text(n.article,100),social:text(n.social,100)};});
 if(!ids.has(input.root))throw fail('Falta la idea central.');
 const edgeIds=new Set();const edges=input.edges.map(e=>{if(typeof e.id!=='string'||e.id.length>100||!e.id||edgeIds.has(e.id)||!ids.has(e.from)||!ids.has(e.to)||e.from===e.to)throw fail('Conexión inválida.');edgeIds.add(e.id);return {id:text(e.id,100),from:e.from,to:e.to,label:text(e.label,100)};});
 return {id:current?.id||randomUUID(),revision:(current?.revision||0)+1,title:text(input.title,150)||'Plan editorial',root:input.root,nodes,edges,updated:new Date().toISOString()};
}
export function publicWorkspace(value,canManage=false){return {maps:value.maps||[],social:value.social||[],buffer:{connected:Boolean(value.buffer),organization:value.buffer?.organization||null,channels:value.buffer?.channels||[],canManage}};}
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
export function createEditorial({load,save,owner,seal,unseal,query=bufferQuery}){
 return async(path,method,input,auth)=>{
 const stored=await load(auth),value=stored.value||{maps:[],social:[]};value.maps||=[];value.social||=[];
 const persist=()=>save(auth,{value,revision:(stored.revision||0)+1,updated:new Date().toISOString()});
 if(path==='/api/editorial'&&method==='GET')return publicWorkspace(value,await owner(auth));
 if(method!=='POST')throw fail('Ruta no disponible.',404);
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
