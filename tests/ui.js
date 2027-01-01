const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const out='/tmp/claude-0/s/787817017737/scratchpad/';
const run=async(w,h,shots)=>{const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&errs.push(m.text()));
 await p.goto(''+(process.env.SITE||'http://127.0.0.1:4566')+'/');const shot=async n=>{if(shots)await p.screenshot({path:out+n+w+'.png'})};const wide=async n=>{const x=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(x>0)errs.push(n+' overflows '+x)};
 const c=a=>p.locator(`[data-a=${a}]:not([disabled])`).first();
 await shot('start');await wide('start');await p.fill('#nm','<b>Me & "Co"');await p.fill('#sd','TEST7');await c('start').click();await shot('draft');await wide('draft');
 for(const k of['B','B','I','I','S','S']){await p.click(`[data-a=fk][data-v=${k}]`);await c('draft').click()}
 if(await c('endDraft').count())await c('endDraft').click();
 const seen={};for(let w2=1;w2<=10;w2++){await wide('trade');if(w2===3)await shot('trade');
  if(w2===2){const i=p.locator('[data-c=bid]').first();await i.fill(await i.getAttribute('min'));await i.dispatchEvent('change');const o=await p.locator('#pf option').nth(1).getAttribute('value');await p.selectOption('#pf',o)}
  if(w2===3)await p.reload();
  if(await c('sell').count()){await c('sell').click();seen.sell=1}
  await c('trades').click();if(await c('trades').count()){seen.refused=await p.textContent('#toast');await p.selectOption('#pf','');for(const i of await p.locator('[data-c=bid]').all()){await i.fill('');await i.dispatchEvent('change')}await c('trades').click()}
  if(await c('ctr').count()){await c('ctr').click();seen.ctr=(seen.ctr||0)+1}if(await c('blitz').count()&&!seen.bz3){await c('blitz').click();seen.bz=(seen.bz||0)+1}
  await wide('plan');if(w2===2)await shot('plan');await c('lock').click().catch(async e=>{await p.screenshot({path:out+'fail'+w+'.png'});throw Error(w+' wk'+w2+' '+errs+' | '+await p.textContent('#foot')+await p.textContent('#toast'))});if(await c('lock').count()){errs.push('lock refused '+await p.textContent('#toast'));if(await c('unctr').count())await c('unctr').click();if(await c('blitz').count())await p.locator('[data-a=blitz].on').first().click();await c('lock').click()}
  await p.waitForTimeout(w2===2?1400:60);await wide('results');if(w2===2){await shot('results');await p.locator('#card').screenshot({path:out+'card'+w+'.png'})}await c('next').click()}
 await p.waitForTimeout(1300);await wide('final');await shot('final');console.log(w,'errors',errs,'used',seen,await p.textContent('.screen h1'));await p.close()};
await Promise.all([run(1200,850,1),run(390,844,1)]);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
