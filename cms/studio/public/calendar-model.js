export function validCalendarDate(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const year=Number(value.slice(0,4));return year>=1900&&year<=2200&&!Number.isNaN(Date.parse(value))&&new Date(value+'T12:00:00Z').toISOString().slice(0,10)===value;}
export const validCalendarTime=value=>typeof value==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
export function calendarToday(now=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);}
export function shiftDay(date,amount){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+amount);return d.toISOString().slice(0,10);}
export function shiftMonth(date,amount){const d=new Date(date+'T12:00:00Z'),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+amount);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));const next=d.toISOString().slice(0,10);return validCalendarDate(next)?next:date;}
export function calendarDays(month){if(!validCalendarDate(month+'-01'))throw new Error('Mes inválido.');const date=month+'-01',offset=(new Date(date+'T12:00:00Z').getUTCDay()+6)%7;return Array.from({length:42},(_,i)=>shiftDay(date,i-offset));}
export const eventEnd=row=>validCalendarDate(row.end_date)&&row.end_date>=row.date?row.end_date:row.date;
export const eventTime=row=>row.start_time||(validCalendarTime(row.value)?row.value:'');
export function calendarEvents(rows,{admin=false}={}){return rows.filter(row=>row.kind==='event'&&validCalendarDate(row.date)&&(admin||!row.status||row.status==='published')).map(row=>({...row,end_date:eventEnd(row),start_time:eventTime(row)})).sort((a,b)=>(a.date+' '+a.start_time).localeCompare(b.date+' '+b.start_time)||a.title.localeCompare(b.title));}
export const eventsOnDay=(events,date)=>events.filter(row=>row.date<=date&&row.end_date>=date);
export function eventsInMonth(events,month){const d=new Date(month+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+1);const next=d.toISOString().slice(0,10);return events.filter(row=>row.date<next&&row.end_date>=month+'-01');}
