const assert=require('assert');const URL_=process.env.API||'http://127.0.0.1:4566/api/league';
const P=async b=>{const r=await fetch(URL_,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});return{s:r.status,...await r.json()}};
const mv=(t,v,op,m,x={})=>P({op,code:v.code,token:t,season:v.season,week:v.S&&v.S.week,phase:v.S&&v.S.phase,m,...x});
require('../public/engine.js');const M=globalThis.Mogul;
const SECRET=/"(luck|coin|sell|key|aiBids|stock|wantBz|A|r)":/;
function clean(r){const s=JSON.stringify(r);assert(!SECRET.test(s),'secret field '+(s.match(SECRET)||'')[0]);const S=r.view&&r.view.S;if(!S)return;
 for(const f of S.films){if(f.opened===null&&!(S.ev===4&&f.date===S.week+1))assert.equal(f.C,undefined,'hidden critic score leaked');if(f.opened===null&&f.o){assert(!f.ins&&!f.bz&&!f.dir);assert(f.date===null||S.week>1&&f.date<=S.week+1,'hidden date leaked')}}
 for(const f of S.market)assert.equal(f.C,undefined);for(const s of S.st.slice(1))assert.equal(s.cash,0);assert.equal(S.seed,r.view.code)}
(async()=>{
 const a=await P({op:'create',name:'Alpha <b>',pace:'party',open:true}),code=a.view.code;assert.equal(a.s,200,a.error);assert.equal(a.view.seats[0].name,'Alpha b');
 assert((await P({op:'list'})).leagues.some(l=>l.code===code));
 const js=await Promise.all(['Bravo','Cygnet'].map(name=>P({op:'join',code,name})));js.forEach(j=>assert.equal(j.s,200,j.error));
 assert.equal((await P({op:'join',code,name:'bravo'})).s,400);assert.equal((await P({op:'poll',code,token:'x'})).s,403);assert.equal((await P({op:'start',code,token:js[0].token})).s,400);
 const poll=t=>P({op:'poll',code,token:t});
 let s=await P({op:'start',code,token:a.token});assert.equal(s.view.S.phase,'draft');clean(s);assert.equal((await P({op:'join',code,name:'Late'})).s,400);
 const T=[a.token,...js.sort((x,y)=>x.view.seats.length-y.view.seats.length).map(j=>j.token)];
 // cheating and malformed moves
 for(const[op,m]of[['wish',{ids:[1,1]}],['wish',{ids:[9999]}],['wish',{ids:'x'}],['date',{film:0,v:1}],['loan',{}],['__proto__',{}]])assert.equal((await mv(T[0],s.view,op,m)).s,400,op);
 assert.equal((await mv(T[0],s.view,'ready',0,{v:true})).s,400);assert.equal((await mv(T[0],s.view,'wish',{ids:[1]},{week:4})).s,409);
 // all want the same films: the snake must settle it
 const want=[...s.view.S.films].sort((x,y)=>y.P/y.cost*(y.k==='B'?1.3:1.5)-x.P/x.cost*(x.k==='B'?1.3:1.5)).slice(0,30).map(f=>f.id);
 const seen={};let hp=0;
 const turn=async(t,k)=>{let r=await poll(t);assert.equal(r.s,200,r.error);clean(r);let v=r.view,S=v.S;const go=async(op,m,ok=true)=>{const q=await mv(t,v,op,m);if(ok)assert.equal(q.s,200,op+' '+JSON.stringify(m)+' '+q.error);if(q.s===200){clean(q);v=q.view;S=v.S;seen[op]=(seen[op]||0)+1}return q};
  if(S.phase==='draft')await go('wish',{ids:want});
  if(S.phase==='trade'){assert.equal((await mv(t,v,'bid',{film:-1,v:1})).s,400);assert.equal((await mv(t,v,'date',{film:0,v:5})).s,400);
   const o=S.offers[0];if(o)await go('answer',{film:o.film,yes:true});
   const hum=S.films.find(f=>f.o&&!S.st[f.o].ai&&M.canPoach(S,f)&&f.paid*1.5<S.st[0].cash);if(hum&&M.slots(S,0)<7)await go('poach',{film:hum.id,pct:1.5});
   const m=S.market.find(m=>m.cost*1.05+(hum?hum.paid*1.5:0)<S.st[0].cash);if(m&&M.slots(S,0)<7)await go('bid',{film:m.id,v:m.cost*1.05})}
  if(S.phase==='plan'){for(const b of M.offersFor(S,0)){await go('answer',{film:b.film,yes:k===0});hp++}
   const f=M.opening(S,0)[0];if(f){assert.equal((await mv(t,v,'date',{film:f.id,v:S.week})).s,S.week===1?200:400);if(S.st[0].blitz<3)await go('blitz',{film:f.id,on:true})}
   const u=M.own(S,0).filter(M.unreleased);assert.equal((await mv(t,v,'ins',{film:S.films.find(f=>f.o>0).id,on:true})).s,400);
   for(const x of u){const g=M.targets(S,0,x);if(g.length&&(x.date===S.week||x.date===null||x.date>S.week+1)){await go('ctr',{film:x.id,target:g[0].id});break}}
   if(M.checkPlan(S,0)){for(const x of M.opening(S,0))if(x.bz)await go('blitz',{film:x.id,on:false});if(S.plan.ctr)await go('ctr',{film:null})}}
  r=await mv(t,v,'ready',0,{v:true});if(r.s!==200&&S.phase==='trade'){for(const id in S.plan.bids)await go('bid',{film:+id,v:0});await go('poach',{film:null});r=await mv(t,v,'ready',0,{v:true})}assert.equal(r.s,200,r.error);clean(r);return r};
 let n=0;while(true){const v=(await poll(T[0])).view;if(v.S.phase==='final')break;assert(n++<22);await Promise.all(T.map(turn));if(v.S.phase==='draft'){const w=(await poll(T[1])).view.S;const ids=w.films.filter(f=>f.o!==null).length;assert(ids>30);assert(w.films.filter(f=>f.o===0).length>1)}}
 const V=await Promise.all(T.map(async t=>(await poll(t)).view));
 // every manager sees the same league from their own chair
 const nws=V.map(v=>v.S.st.map(x=>x.name+x.nw.toFixed(6)).sort().join());assert.equal(new Set(nws).size,1);assert.equal(new Set(V.map(v=>v.S.st[0].name)).size,3);for(const v of V)assert(v.S.awards.length===4&&v.S.res.w===10);
 await Promise.all(T.map((t,k)=>mv(t,V[k],'ready',0,{v:true})));let v=(await poll(T[0])).view;assert.equal(v.season,2);assert.equal(v.S.phase,'draft');
 for(const t of T)await P({op:'leave',code,token:t});assert.equal((await poll(T[0])).s,404);
 console.log('server ok, moves used',seen,'bids between people',hp,'state size KB',Math.round(JSON.stringify(V[0]).length/1024))})().catch(e=>{console.error(e);process.exit(1)});
