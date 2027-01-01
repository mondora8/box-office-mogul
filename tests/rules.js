// deadlines, idle managers, bots taking over, money conservation between people
const R=require('../api/_rules.js'),M=globalThis.Mogul,assert=require('assert');
for(let k=0;k<300;k++){const{L}=R.create('One','party',false);R.join(L,'Two');R.join(L,'Three');let now=0;const A=(i,op,x={})=>R.act(L,i,{op,season:L.season,week:L.S&&L.S.week,phase:L.S&&L.S.phase,...x},now);
 R.act(L,0,{op:'start'},0);assert(!R.advance(L,10));if(k%3)A(0,'wish',{m:{ids:L.S.films.slice(0,30).map(f=>f.id)}});let n=0;
 while(L.S.phase!=='final'){assert(n++<25);if(k%2&&L.S.week<5&&!L.S.st[0].ai){try{A(0,'ready',{v:true})}catch(e){if(!e.user)throw e}}
  if(n===8){const was=L.seats[1].missed;assert(was>=2&&L.S.st[1].ai);A(1,'back');assert(!L.S.st[1].ai)}if(n===12&&k%5===0)A(2,'leave');
  now+=3e5;assert(R.advance(L,now));for(const s of L.S.st){assert(Number.isFinite(s.cash));assert(s.blitz<=3&&s.ctr<=3);assert(M.slots(L.S,s.id)<=8)}for(let i=0;i<3;i++)if(!L.seats[i].bot)R.view(L,i,now)}
 assert(L.S.st.every(s=>s.pts>=0)&&L.S.st.reduce((a,s)=>a+s.pts,0)===120);assert(!R.advance(L,now+9e9));A(0,'ready',{v:true});assert(R.advance(L,now+9e9));assert.equal(L.season,2)}
// a human-to-human bid: money is held, then paid to the seller once
{const{L}=R.create('One','party',false);R.join(L,'Two');R.act(L,0,{op:'start'},0);const S=()=>L.S,A=(i,op,x={})=>R.act(L,i,{op,season:1,week:S().week,phase:S().phase,...x},0);
 const sl=S().films.filter(f=>f.k!=='B');A(0,'wish',{m:{ids:sl.slice(0,4).map(f=>f.id)}});A(1,'wish',{m:{ids:sl.slice(10,14).map(f=>f.id)}});A(0,'ready',{v:true});A(1,'ready',{v:true});R.advance(L,1);
 const f=S().films.find(f=>f.o===1&&f.date>2);S().aiBids=[];S().offers=[];const c=S().st[0].cash,paid=f.paid;A(0,'poach',{m:{film:f.id,pct:1.5}});A(0,'ready',{v:true});A(1,'ready',{v:true});R.advance(L,1);
 assert.equal(S().pend.length,1);assert(Math.abs(S().st[0].cash-(c-1.5*paid))<1e-9);assert.equal(R.view(L,1,1).S.pend.length,1);assert(!R.view(L,1,1).S.news.some(n=>n.startsWith('Your bid')));A(1,'answer',{m:{film:f.id,yes:true}});A(0,'ready',{v:true});A(1,'ready',{v:true});R.advance(L,2);assert.equal(f.o,0);assert(S().news.some(n=>typeof n==='string'&&n.includes('bought')));assert(Math.abs(f.paid-1.5*paid)<1e-9)}
console.log('rules ok');
