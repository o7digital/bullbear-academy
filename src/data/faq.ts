import source from './faq.json';
import {records,localized} from './content';
export const faqSourceId=source.originalId;
export const faqIds=source.questions.map(row=>row.id);
export function getFAQ(locale='es'){
 return source.questions.flatMap(seed=>{
  const row=records.find(row=>row.id===seed.id);
  if(records.length&&!row)return [];
  return [{...localized(row||seed,locale),group:seed.group}];
 }).sort((a,b)=>(a.sort??0)-(b.sort??0));
}
