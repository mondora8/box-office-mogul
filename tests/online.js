// two people in real browsers: create, invite link, draft, ten weeks, rematch
const{chromium}=require('playwright');const SITE=process.env.SITE||'http://127.0.0.1:4566',out=process.env.OUT||'/tmp/';
(async()=>{const b=await chromium.launch(),errs=[];const mk=async(w,h,n)=>{const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(n+': '+e.message));p.n=n;return p};
 const A=await mk(1200,850,'A'),B=await mk(390,844,'B');const shot=(p,n)=>p.screenshot({path:out+'on-'+n+'.png'});const c=(p,a)=>p.locator(`[data-a=${a}]:not([disabled])`).first();
 const wide=async(p,n)=>{const x=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(x>0)errs.push(n+' overflows '+x)};
 await A.goto(SITE);await A.waitForTimeout(500);await shot(A,'home');await A.fill('#nm','Ada Films');await c(A,'create').click();await A.waitForSelector('.code');const code=(await A.textContent('.code')).trim();
 await B.goto(SITE+'/#join-'+code);await wide(B,'home');await B.fill('#nm','Bo & Co');await c(B,'join').click();await B.waitForSelector('.code');await A.getByText('Bo & Co').waitFor();await shot(A,'lobby');await c(A,'startL').click();
 for(const p of[A,B]){await c(p,'fill').waitFor();await p.locator('.grid [data-a=wish]').nth(p===A?2:5).click();await c(p,'fill').click()}await shot(B,'draft');await wide(B,'draft');
 const fin=async p=>{await p.locator('#foot [data-a=ready]').first().click()};
 const both=async()=>{await fin(A);await A.locator('#foot').getByText(/Change my moves|On to|Lock|Finish|Awards/).first().waitFor();await fin(B)};
 await both();const used={};
 for(let w=1;w<=10;w++){for(const p of[A,B])await p.getByText(`Week ${w}: trading floor`).waitFor();
  if(w===2){const o=await A.locator('#pf optgroup[label="Bo & Co"] option').first();if(await o.count()){await A.selectOption('#pf',await o.getAttribute('value'));await A.selectOption('#pp','1.25');used.poach=1}}
  if(w===3){await B.reload();if(await B.locator('[data-a=resume]').count())await c(B,'resume').click();await B.getByText('Week 3: trading floor').waitFor()}
  if(await c(B,'sell').count()){await c(B,'sell').click()}await wide(B,'trade');
  await fin(A);await A.waitForTimeout(150);if(await A.locator('#toast').textContent()){await A.selectOption('#pf','');await A.waitForTimeout(200);used.poach=0;await fin(A)}if(w===2)await shot(A,'waiting');await fin(B);
  for(const p of[A,B])await p.getByText(`Week ${w}: release plan`).waitFor();
  if(w===2)await shot(B,'plan');if(await c(B,'sell').count()){await c(B,'sell').click();used.sold=1}
  if(await c(A,'ctr').count()){await c(A,'ctr').click();used.ctr=1}else if(!used.bz3&&await c(A,'blitz').count()){await c(A,'blitz').click();used.bz=1}
  await A.waitForTimeout(150);await fin(A);await A.waitForTimeout(200);const t=await A.locator('#toast').textContent();if(/afford/.test(t)){for(const x of['unctr','blitz'])if(await A.locator(`[data-a=${x}].on`).count())await A.locator(`[data-a=${x}].on`).first().click();await A.waitForTimeout(200);await fin(A)}
  await fin(B);for(const p of[A,B])await p.locator('[data-a=see]').waitFor();await wide(B,'results');if(w===2){await A.waitForTimeout(1200);await shot(A,'results')}
  const sc=async p=>(await p.locator('.duel .num').allTextContents()).join();if(w===1)used.scores=[await sc(A),await sc(B)];for(const p of[A,B])await c(p,'see').click()}
 for(const p of[A,B])await p.getByText('Final standings').waitFor();await A.waitForTimeout(1200);await shot(A,'final');const nm=async p=>(await p.locator('table').first().innerText()).replace(/\s+/g,' ');if(await nm(A)!==await nm(B))errs.push('standings differ');
 for(const p of[A,B])await fin(p);for(const p of[A,B])await p.getByText('Secret wishlist draft').waitFor();
 for(const p of[A,B]){await c(p,'ask').click();await c(p,'leave').click();await p.getByText('Create a league').waitFor()}
 console.log('online errors',errs,'used',used);await b.close()})().catch(e=>{console.error(String(e).slice(0,600));process.exit(1)});
