// Format the imported notice without rewriting its legal wording.
const chineseHeadings=new Set(['我们收集的个人数据','数据控制方的身份和地址','个人数据处理的目的','限制使用或披露您的个人数据的选项和方式','行使您的 ARCO 权利（访问、更正、取消和反对）的方式']);
const normalize=value=>value.replace(/\s+/gu,' ').trim();
const usesCasedAlphabet=value=>{const letters=value.match(/\p{L}/gu)||[];return letters.length>0&&letters.filter(letter=>letter.toLocaleUpperCase()!==letter.toLocaleLowerCase()).length>letters.length*.7;};
const isHeading=value=>chineseHeadings.has(value)||(value.length>=24&&usesCasedAlphabet(value)&&value===value.toLocaleUpperCase()&&!/[.;:“”«»]/u.test(value));
export const privacyEmail='contacto@bullandbear-academy.com';

export function privacyParagraphs(lines){
 const result=[];let current=[];
 for(const line of lines){
  if(/^[IVX]+\.\s/u.test(line)){
   if(current.length)result.push({kind:'paragraph',text:current.join(' ')});
   result.push({kind:'heading',text:line});current=[];continue;
  }
  current.push(line);
  if(/[.!?;:。！？；：]$/u.test(line)){
   result.push({kind:'paragraph',text:current.join(' ')});current=[];
  }
 }
 if(current.length)result.push({kind:'paragraph',text:current.join(' ')});
 return result;
}

export function parsePrivacyNotice(body){
 const lines=String(body||'').split(/\r?\n/u).map(normalize).filter(Boolean);
 // The imported WordPress notice repeats its first heading before its preamble.
 const repeated=lines.findIndex((line,index)=>index>1&&line===lines[1]);
 const start=repeated>=0?repeated:lines.findIndex((line,index)=>index>0&&isHeading(line));
 if(start<0)return {preamble:privacyParagraphs(lines),sections:[]};
 const preamble=lines.slice(1,start).filter((line,index)=>!(repeated>=0&&index===0)&&line.toLocaleLowerCase()!==lines[0].toLocaleLowerCase());
 const sections=[];
 for(const line of lines.slice(start)){
  if(isHeading(line)||line===lines[start])sections.push({id:`privacy-section-${sections.length+1}`,title:line,lines:[]});
  else sections.at(-1)?.lines.push(line);
 }
 return {preamble:privacyParagraphs(preamble),sections:sections.map(section=>({...section,blocks:privacyParagraphs(section.lines)}))};
}

export function privacyHeading(value,locale='es'){
 const lower=value.toLocaleLowerCase(locale).replace(/\barco\b/gu,'ARCO');
 return lower.charAt(0).toLocaleUpperCase(locale)+lower.slice(1);
}
