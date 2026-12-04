const guide=document.querySelector<HTMLElement>('[data-faq-guide]');
if(guide){
 const input=guide.querySelector<HTMLInputElement>('#faq-search')!;
 const clear=guide.querySelector<HTMLButtonElement>('[data-faq-clear]')!;
 const count=guide.querySelector<HTMLElement>('[data-faq-count]')!;
 const empty=guide.querySelector<HTMLElement>('[data-faq-empty]')!;
 const questions=[...guide.querySelectorAll<HTMLDetailsElement>('[data-faq-question]')];
 const topics=[...guide.querySelectorAll<HTMLElement>('[data-faq-topic]')];
 const links=[...guide.querySelectorAll<HTMLAnchorElement>('[data-faq-topic-link]')];
 const messages=JSON.parse(guide.dataset.messages!);
 const plural=new Intl.PluralRules(document.documentElement.lang);
 const normalize=(text:string)=>text.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase(document.documentElement.lang).replace(/\s+/g,' ').trim();
 const content=new Map(questions.map(row=>[row,normalize(row.textContent||'')]));
 let savedOpen:Map<HTMLDetailsElement,boolean>|undefined;
 function filter(){
  const query=normalize(input.value),tokens=query.split(' ').filter(Boolean);
  if(query&&!savedOpen)savedOpen=new Map(questions.map(row=>[row,row.open]));
  let visible=0;
  for(const row of questions){row.hidden=tokens.some(token=>!content.get(row)!.includes(token));if(!row.hidden)visible++;if(query)row.open=!row.hidden;else if(savedOpen)row.open=savedOpen.get(row)||false;}
  if(!query)savedOpen=undefined;
  for(const topic of topics){const visibleRows=[...topic.querySelectorAll<HTMLDetailsElement>('[data-faq-question]')].filter(row=>!row.hidden);topic.hidden=!visibleRows.length;const link=links.find(link=>link.dataset.faqTopicLink===topic.dataset.faqTopic)!;link.hidden=topic.hidden;link.querySelector('small')!.textContent=String(visibleRows.length);}
  clear.hidden=!query;empty.hidden=visible!==0;
  count.textContent=(messages[plural.select(visible)]||messages.other).replace('{count}',String(visible));
 }
 function reset(){input.value='';filter();input.focus();}
 input.addEventListener('input',filter);
 input.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();reset();}});
 clear.addEventListener('click',reset);guide.querySelector('[data-faq-reset]')?.addEventListener('click',reset);
 function openHash(){let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}const row=questions.find(row=>row.id===id);if(!row)return;if(input.value){input.value='';filter();}row.open=true;requestAnimationFrame(()=>row.scrollIntoView({block:'start'}));}
 window.addEventListener('hashchange',openHash);openHash();
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)for(const link of links){if(link.dataset.faqTopicLink===(entry.target as HTMLElement).dataset.faqTopic)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}},{rootMargin:'-10% 0px -65% 0px'});topics.forEach(topic=>observer.observe(topic));}
 guide.querySelector<HTMLElement>('[data-faq-tools]')!.hidden=false;
 const chat=document.querySelector<HTMLButtonElement>('[data-faq-chat]'),launcher=document.querySelector<HTMLButtonElement>('[data-olivia-open]');
 if(chat&&launcher){chat.hidden=false;chat.addEventListener('click',()=>launcher.click());}
}
