import {records,localized} from './content';
import archive from './events.json';
import club from './trading-club.json';
export const originalEventContent=['bba-1d32807e0e2cff28330c84ea9fca','bba-8490877f4118d94f23367bf5b0b3','bba-ebc67bba4398f98b6e0eb3c973c1','bba-b2e0eafa6b40f34795b9e134063a','bba-4cb75e286de32a5a56399d7e627e'];
export function academyEvents(locale='es'){
 const pool=records.length?records:[...archive.events,...club.events.map(row=>({...row,kind:'event',section:'trading-club',status:'published'}))];
 return pool.filter(row=>row.kind==='event'&&row.date).map(row=>localized(row,locale));
}
