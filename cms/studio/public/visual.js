import {visualEditorMarkup,mountVisualEditor} from './visual-editor.js';
import {editingLegend} from './editor-guidance.js';
export function createVisualUI({state,api,esc,head,openEditor,toast}){
 let instance,pending=new Map(),saving=false,lastSelection='inicio';
 const key=target=>`${target.id}:${target.field}`;
 const rowOf=target=>state.records.find(r=>r.id===target.id);
 const valueOf=target=>pending.get(key(target))?.value??rowOf(target)?.[target.field]??'';
 const photoOf=row=>pending.get(`${row.id}:image`)?.value||rowOf(row)?.image||row.thumbnail||'/assets/hero.webp';
 const hasChanges=()=>pending.size>0;
 function destroy(){instance?.destroy();instance=null;pending.clear();}
 function discard(){return !hasChanges()||confirm('Tienes cambios visuales sin guardar. ¿Quieres descartarlos?');}
 async function save(){
  saving=true;
  try{
   const ids=[...new Set([...pending.values()].map(p=>p.target.id))];
   for(const id of ids){const changes=[...pending.values()].filter(p=>p.target.id===id),input=Object.fromEntries(changes.map(p=>[p.target.field,p.value]));
    const {data}=await api('content/'+id,'PATCH',input);state.records[state.records.findIndex(r=>r.id===id)]=data;
    for(const change of changes)pending.delete(key(change.target));
   }
   toast('Cambios guardados y traducidos. Publica en dev para actualizar el sitio.');
  }finally{saving=false;}
 }
 function render(selectedSection){if(selectedSection)lastSelection=selectedSection;
  const pages=state.session.sections.filter(s=>!['mentores','ajustes'].includes(s[0])).map(([id,title,path])=>({id,title,path}));
  pages.push(...state.records.filter(r=>r.kind==='course'&&r.status==='published').map(r=>({id:'course:'+r.id,title:'Curso · '+r.title,path:'/tienda/producto/'+r.id+'/',course:r.id})));
  pages.push(...state.records.filter(r=>r.kind==='article'&&r.status==='published').map(r=>({id:'article:'+r.id,title:'Noticia · '+r.title,path:'/noticias/'+r.slug+'/',article:r.id})));
  const page=pages.find(p=>p.id===lastSelection)||pages[0];
  document.querySelector('#main').innerHTML=head('Edita tu sitio, directamente.','Haz clic en los textos verdes. Cambia fotografías y vídeos en las zonas azules. El SEO está protegido en rojo.')+editingLegend()+`<div class="visual-page-picker"><label>Página del sitio<select id="visual-page">${pages.map(p=>`<option value="${esc(p.id)}" ${p===page?'selected':''}>${esc(p.title)}</option>`).join('')}</select></label><a class="button" data-editing-kind="seo" href="#seo">SEO · Superusuario</a><a class="button" data-editing-kind="media" href="#gallery">Fotos y vídeos</a></div>`+visualEditorMarkup();
  const related=r=>r.section===page.id||r.section==='ajustes'||page.id==='inicio'&&['mentores','contacto'].includes(r.section)||page.course&&r.id===page.course||page.article&&r.id===page.article;
  const rows=state.records.filter(r=>r.kind==='text'||related(r)).flatMap(r=>(r.kind==='text'?['value']:['title','body','value','duration','mentor','category']).filter(field=>r[field]).map(field=>({target:{collection:'academy_content',id:r.id,field},label:r.kind==='text'?r.key:r.title+' · '+({body:'Descripción',value:'Resumen',title:'Título',duration:'Duración',mentor:'Mentor',category:'Categoría'}[field]),section:state.session.sections.find(s=>s[0]===r.section)?.[1],rich:/<(?:em|strong|br)\b/i.test(r[field])})));
  const photos=state.records.filter(r=>r.image||r.video).map(r=>({...r,collection:'academy_content',label:r.title,thumbnail:r.video&&/^[\w-]{11}$/.test(r.video)?'https://i.ytimg.com/vi/'+r.video+'/hqdefault.jpg':undefined}));
  instance=mountVisualEditor(document.querySelector('.visual-editor'),{section:page,rows,photos,valueOf,photoOf,prefs:{device:window.innerWidth<700?'mobile':'desktop'},dirtyCount:()=>pending.size,busy:()=>saving,
   onText(target,value){const original=rowOf(target)?.[target.field]||'';if(value===original)pending.delete(key(target));else pending.set(key(target),{target,value});},
   async onPhoto(row,file){if(file.size>25*1024*1024)throw Error('Las fotos pueden pesar hasta 25 MB.');const form=new FormData();form.set('file',file);const {data}=await api('upload','POST',form);const target={id:row.id,field:'image'};pending.set(key(target),{target,value:data.id});},
   onSave:save,onEditVideo(row){if(hasChanges()){toast('Guarda primero los cambios de la página.');return;}openEditor(rowOf(row));}
  });
  document.querySelector('#visual-page').onchange=event=>{if(saving||!discard()){event.target.value=lastSelection;return;}lastSelection=event.target.value;destroy();render();};
 }
 return {render,destroy,discard,hasChanges,busy:()=>saving,refresh:()=>instance?.refresh()};
}
