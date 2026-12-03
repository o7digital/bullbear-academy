// Run with the Bull Academy admin token in memory; existing content is preserved.
const base=process.env.DIRECTUS_URL,token=process.env.ADMIN_TOKEN;
if(base!=='https://directus-dev-3e70.up.railway.app'||!token)throw Error('Use the Bull Academy CMS and its admin token.');
async function api(path,method='GET',body){const r=await fetch(base+path,{method,headers:{Authorization:`Bearer ${token}`,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});if(!r.ok)throw Error(`${method} ${path}: ${r.status} ${JSON.stringify((await r.json()).errors)}`);return r.status===204?null:(await r.json()).data;}
const collections=await api('/collections');
const field=(name,type='string',schema={})=>({field:name,type,schema:{is_nullable:true,...(type==='string'?{max_length:2000}:{}),...schema},meta:{interface:type==='text'?'input-multiline':type==='json'?'input-code':'input',width:'full'}});
if(!collections.some(c=>c.collection==='academy_seo'))await api('/collections','POST',{collection:'academy_seo',schema:{},meta:{icon:'manage_search'},fields:[field('id','string',{is_primary_key:true,is_nullable:false,max_length:200}),...['section','title','status','source_hash'].map(name=>field(name)),...['body','value'].map(name=>field(name,'text')),field('translations','json')]});
const policy=(await api('/policies?limit=-1')).find(p=>p.name==='Bull Academy website build');
if(!policy)throw Error('Website build policy not found.');
const permissions=await api('/permissions?limit=-1');
if(!permissions.some(p=>(p.policy?.id||p.policy)===policy.id&&p.collection==='academy_seo'&&p.action==='read'))await api('/permissions','POST',{policy:policy.id,collection:'academy_seo',action:'read',fields:['*'],permissions:{}});
console.log('SEO collection ready; build reader can read; editor has no SEO permissions.');
