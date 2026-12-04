import archive from './webinars.json';
import {records,localized,type ContentRecord} from './content';
export const webinarSourceId='bba-b9e6b475bf408bd803178e07f9b2';
export function webinars(locale='es'){
 const defaults=new Map(archive.videos.map(row=>[row.id,row]));
 const pool:ContentRecord[]=records.length?records:archive.videos;
 return pool.filter(row=>row.kind==='media'&&row.section==='webinars'&&row.video).map(row=>{
  const original=defaults.get(row.id),sameVideo=original?.video===row.video;
  return {...localized(row,locale),topic:row.category||'Fundamentos',image:row.image||(sameVideo?original.image:''),available:sameVideo?original.available:true};
 }).sort((a,b)=>(a.sort||0)-(b.sort||0));
}
