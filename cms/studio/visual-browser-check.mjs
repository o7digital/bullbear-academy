// Firefox integration check against a running Studio. Credentials are environment-only.
// A temporary text edit is restored, with its original translations, in the finally block.
import assert from 'node:assert/strict';
const {firefox}=await import(process.env.PLAYWRIGHT_MODULE||'@playwright/test');
const origin=process.env.STUDIO_TEST_URL||'http://127.0.0.1:3400';
const browser=await firefox.launch({executablePath:process.env.FIREFOX_EXECUTABLE_PATH});
const page=await browser.newPage({viewport:{width:1550,height:1100}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));
let original,modified;
const adminHeaders={Authorization:'Bearer '+process.env.CMS_TEST_TOKEN,'Content-Type':'application/json'};
async function restore(){if(!original||!modified)return;const response=await fetch(process.env.DIRECTUS_URL+'/items/academy_content/'+original.id,{method:'PATCH',headers:adminHeaders,body:JSON.stringify({value:original.value,translations:original.translations,source_hash:original.source_hash})});assert.ok(response.ok,'Restore original source and translations');modified=false;}
try{
 await page.goto(origin);await page.locator('#login-form [name=email]').fill(process.env.STUDIO_TEST_EMAIL);await page.locator('#login-form [name=password]').fill(process.env.STUDIO_TEST_PASSWORD);await page.locator('#login-form button').click();
 await page.locator('.visual-editor iframe').waitFor({timeout:30000});await page.locator('.visual-loading').waitFor({state:'hidden',timeout:60000});
 const frame=page.frameLocator('.visual-editor iframe');
 assert.ok(await frame.locator('[data-studio-editable]').count()>40,'Real page text is editable');
 assert.ok(await frame.locator('[data-studio-photo]').count()>3,'Photo and video targets are available');
 const target=frame.locator('#hero-title [data-studio-editable]').first();
 const marker=JSON.parse(await target.getAttribute('data-studio-text'));
 const content=await (await page.request.get(origin+'/api/content')).json();original=content.data.find(r=>r.id===marker.id);assert.ok(original);
 const changed=original.value+' · revisión visual';await target.fill(changed);await page.locator('[data-visual-save]').isEnabled();
 await page.screenshot({path:'/tmp/bull-academy-visual.png',fullPage:true});
 modified=true;await page.locator('[data-visual-save]').click();
 await page.waitForFunction(()=>document.querySelector('.visual-status').textContent.startsWith('Haz clic'),{},{timeout:150000});
 const saved=(await (await page.request.get(origin+'/api/content')).json()).data.find(r=>r.id===original.id);
 assert.equal(saved.value,changed);assert.equal(Object.keys(saved.translations).length,7);
 await page.reload();await page.locator('.visual-loading').waitFor({state:'hidden',timeout:60000});
 assert.equal(await page.frameLocator('iframe').locator('#hero-title [data-studio-editable]').first().textContent(),changed,'Saved value survives reload before publication');
 await restore();
 await page.locator('[data-visual-mode=preview]').click();assert.equal(await frame.locator('body').getAttribute('data-studio-readonly'),'');
 await page.locator('[data-visual-mode=edit]').click();
 await page.locator('[data-visual-device=mobile]').click();assert.equal(await page.locator('.visual-dimensions').textContent(),'390 px');
 const photo=frame.locator('[data-studio-photo]').first();await photo.click();await page.locator('[data-upload-visual]').waitFor();
 await page.selectOption('#visual-page','course:forex-para-todos');await page.locator('.visual-loading').waitFor({state:'hidden',timeout:60000});
 assert.ok(await page.frameLocator('iframe').locator('.course-title[data-studio-editable]').count(),'Course title is directly editable');
 await page.locator('#navigation a[href="#seo"]').click();await page.locator('#seo-unlock').waitFor();
 assert.equal((await page.request.get(origin+'/api/seo')).status(),403,'SEO stays locked on the server');
 await page.locator('#seo-unlock input').fill(process.env.SEO_TEST_PASSWORD);await page.locator('#seo-unlock button').click();await page.locator('#seo-form').waitFor({timeout:30000});
 await page.locator('#seo-form [name=title]').fill('Bull & Bear Academy — Formación con criterio');
 await page.locator('#seo-form [name=body]').fill('Formación en trading, mentoría y cultura financiera. Bull & Bear Academy.');
 await page.locator('#seo-form button[type=submit]').click();
 await page.waitForFunction(()=>document.querySelector('#seo-form button[type=submit]')?.textContent==='Guardar y traducir SEO',{},{timeout:150000});
 assert.equal(await page.locator('#seo-error').textContent(),'');
 const seo=await (await page.request.get(origin+'/api/seo')).json();assert.ok(seo.data.some(r=>r.section==='inicio'&&Object.keys(r.translations).length===7));
 await page.locator('#seo-lock').click();await page.locator('#seo-unlock').waitFor();assert.equal((await page.request.get(origin+'/api/seo')).status(),403);
 await page.goto(origin+'/#visual');await page.locator('.visual-loading').waitFor({state:'hidden',timeout:60000});await page.setViewportSize({width:390,height:844});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Mobile studio has no horizontal overflow');
 await page.screenshot({path:'/tmp/bull-academy-visual-mobile.png',fullPage:true});
 assert.deepEqual(errors,[]);console.log('Firefox passed: inline edit → translation → persistence → reload; media selection; course editing; SEO unlock/save/lock; mobile.');
}catch(error){await page.screenshot({path:'/tmp/bull-academy-visual-failure.png',fullPage:true});console.log('Browser errors:',errors);console.log('Studio status:',await page.locator('.visual-status').textContent().catch(()=>''));throw error;}finally{await restore();await browser.close();}
