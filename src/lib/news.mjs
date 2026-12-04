export function articlePath(article,locale='es'){
 const slug=typeof article==='string'?article:article.slug;
 return locale==='es'?`/noticias/${slug}/`:`/${locale}/news/${slug}/`;
}
export function articlePeriod(article){return article.date?.slice(0,7)||article.period||'';}
export function sortArticles(rows){return [...rows].filter(row=>row.kind==='article'&&row.status!=='archived'&&row.status!=='draft').sort((a,b)=>articlePeriod(b).localeCompare(articlePeriod(a))||(a.sort||0)-(b.sort||0)||a.id.localeCompare(b.id));}
export function periodLabel(period,locale='es'){
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(period||''))return '';
 return new Intl.DateTimeFormat(locale==='zh'?'zh-Hans':locale==='pt'?'pt-BR':locale,{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(period+'-15T12:00:00Z'));
}
export function storyBlocks(body=''){return body.split(/\n\n+/).filter(Boolean).map(text=>text.startsWith('## ')?{kind:'heading',text:text.slice(3).trim()}:{kind:'paragraph',text});}
