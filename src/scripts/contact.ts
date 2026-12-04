document.querySelectorAll<HTMLFormElement>('[data-academy-contact]').forEach(form=>{
 const shell=form.closest<HTMLElement>('[data-contact-form-shell]')!;
 const messages=JSON.parse(form.dataset.messages!);
 const submit=form.querySelector<HTMLButtonElement>('[data-contact-submit]')!;
 const normalLabel=submit.textContent;
 const error=form.querySelector<HTMLElement>('[data-contact-error]')!;
 const verification=form.querySelector<HTMLButtonElement>('[data-contact-native]')!;
 const success=shell.querySelector<HTMLElement>('[data-contact-success]')!;
 let busy=false;
 const field=(name:string)=>form.elements.namedItem(name) as HTMLInputElement|HTMLTextAreaElement;
 function clearFieldErrors(){form.querySelectorAll('[aria-invalid]').forEach(node=>{node.removeAttribute('aria-invalid');node.removeAttribute('aria-describedby');});form.querySelectorAll<HTMLElement>('[data-field-error]').forEach(node=>node.hidden=true);}
 form.addEventListener('input',event=>{const target=event.target;if(target instanceof HTMLInputElement||target instanceof HTMLTextAreaElement){target.setCustomValidity('');target.removeAttribute('aria-invalid');target.removeAttribute('aria-describedby');const hint=form.querySelector<HTMLElement>(`[data-field-error="${target.name}"]`);if(hint)hint.hidden=true;}});
 form.addEventListener('submit',async event=>{
  if((event as SubmitEvent).submitter?.hasAttribute('data-contact-native'))return;
  event.preventDefault();if(busy)return;
  for(const name of ['name','email','message'])field(name).value=field(name).value.trim();
  for(const name of ['name','message'])field(name).setCustomValidity(field(name).value?'':messages[name]);
  if(!form.reportValidity())return;
  clearFieldErrors();error.hidden=true;verification.hidden=true;
  const data=new FormData(form);
  data.set('source_page',location.origin+location.pathname);
  const interest=form.elements.namedItem('interest') as HTMLSelectElement;
  data.set('interest_label',interest.selectedOptions[0]?.textContent||'');
  busy=true;form.setAttribute('aria-busy','true');submit.disabled=true;submit.textContent=messages.sending;
  const controller=new AbortController(),timeout=window.setTimeout(()=>controller.abort(),25000);
  try{
   const response=await fetch(form.action,{method:'POST',body:data,headers:{Accept:'application/json'},mode:'cors',credentials:'omit',signal:controller.signal});
   const result=await response.json();
   if(!response.ok||!result||result.error||result.errors||!(result.ok===true||typeof result.next==='string')){
    verification.hidden=!/captcha|verification/i.test(JSON.stringify(result));
    if(Array.isArray(result?.errors))for(const issue of result.errors){const input=form.elements.namedItem(issue.field);const hint=form.querySelector<HTMLElement>(`[data-field-error="${CSS.escape(String(issue.field))}"]`);if(input instanceof HTMLElement&&hint){input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby',hint.id);hint.hidden=false;}}
    throw new Error('Submission was not confirmed');
   }
   form.reset();form.hidden=true;success.hidden=false;success.focus();
  }catch{error.textContent=messages.error;error.hidden=false;const invalid=form.querySelector<HTMLElement>('[aria-invalid=true]');(invalid||error).focus();}
  finally{clearTimeout(timeout);busy=false;form.removeAttribute('aria-busy');submit.disabled=false;submit.textContent=normalLabel;}
 });
 shell.querySelector('[data-contact-again]')?.addEventListener('click',()=>{success.hidden=true;form.hidden=false;error.hidden=true;verification.hidden=true;clearFieldErrors();field('name').focus();});
});
