import archive from './trading-club.json';
import {records,localized,type ContentRecord} from './content';

export const clubGroups=[
 {id:'swing',title:'Swing Trading',description:'Aprende estrategias de swing trading efectivas.',schedule:'Martes y jueves · 1:00 PM'},
 {id:'futures',title:'Trading de futuros',description:'Descubre técnicas esenciales para controlar el riesgo.',schedule:'Lunes · 8:30 AM'},
 {id:'tips',title:'Tips trader',description:'',schedule:''},
];
export function clubVideos(locale='es'){
 const defaults=new Map(archive.videos.map(row=>[row.id,row]));
 const byCategory:Record<string,string>={Swing:'swing',Futuros:'futures'};
 const pool:ContentRecord[]=records.length?records:archive.videos.map(row=>({...row,kind:'media',section:'trading-club'}));
 return pool.filter(row=>row.section==='trading-club'&&row.kind==='media'&&row.video&&row.id!=='bba-b651ad6a443be2caf4d6b4872eb0').map(row=>{
  const original=defaults.get(row.id);
  const group=byCategory[row.category||'']||original?.group||'tips';
  return {...localized(row,locale),group,available:original?.video===row.video?original.available:true};
 }).sort((a,b)=>(a.sort||0)-(b.sort||0));
}
export function clubEvents(locale='es'){
 const pool:ContentRecord[]=records.length?records:archive.events.map(row=>({...row,kind:'event',section:'trading-club'}));
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 return pool.filter(row=>row.section==='trading-club'&&row.kind==='event'&&row.date&&row.date<today).map(row=>({...localized(row,locale),group:row.category==='Futuros'?'futures':'swing'})).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
}
