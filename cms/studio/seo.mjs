import {sections,locales,hashSource,assertReady} from './content.mjs';
export function validateSeo(input,current){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['section','title','body'].includes(k)))throw new Error('Formulario SEO inválido.');
 const row={...current,...input};
 if(!sections.some(s=>s[0]===row.section)||row.section==='mentores'||row.section==='ajustes'||current&&row.section!==current.section)throw new Error('Página SEO inválida.');
 for(const [key,max]of [['title',200],['body',500]])if(typeof row[key]!=='string'||!row[key].trim()||row[key].length>max||/[<>]/.test(row[key]))throw new Error('Escribe un título y una descripción sin etiquetas HTML.');
 return {id:row.section,section:row.section,title:row.title.trim(),body:row.body.trim(),value:'',status:'published',translations:current?.translations||{},source_hash:current?.source_hash||''};
}
export async function saveSeo(input,current,translate){
 const row=validateSeo(input,current);
 if(hashSource(row)!==row.source_hash){row.translations=await translate(['title','body','value'].map(key=>({key,value:row[key]})));row.source_hash=hashSource(row);}
 assertReady(row);return row;
}
export const seoSections=sections.filter(s=>!['mentores','ajustes'].includes(s[0]));
