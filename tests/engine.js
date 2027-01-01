require('../public/engine.js');const M=globalThis.Mogul;const N=+process.argv[2]||4000;
const A=process.argv[3]||'human';const mix=A==='human'?[]:[A];
for(const m of mix){let rk=0,w=0,nw=0,by={},min=9,bust=0;for(let g=0;g<N;g++){const S=M.newGame({seed:'t'+g,auto:true,mix:m});let n=0;
 while(S.phase!=='final'){const e=S.phase==='trade'?M.closeTrades(S):S.phase==='plan'?M.lock(S):M.next(S);if(e||n++>60)throw Error(e||'stuck '+S.phase);
  for(const s of S.st){if(!Number.isFinite(s.cash))throw Error('NaN');if(M.slots(S,s.id)>8)throw Error('slots');if(s.blitz>3||s.ctr>3)throw Error('caps')}}
 for(const x of S.final){const s=S.st[x.i],b=by[x.i]??={n:s.name,nw:0,w:0};b.nw+=x.nw/N;if(s.cash<0)bust++}by[S.final[0].i].w+=100/N}
 console.log(m,Object.values(by).map(b=>`${b.n} ${b.nw.toFixed(2)} ${b.w.toFixed(0)}%`).join(' | '),'neg',(bust/N/8*100).toFixed(1)+'%')}
// human path: drafts, random legal-ish actions, and a save/load round trip every step
let refused={};for(let g=0;g<(mix.length?0:800);g++){let S=M.newGame({seed:'h'+g,name:'Me'});let bad=false;const r=()=>bad?.95:Math.random();let n=0;
 while(S.phase!=='final'){if(n++>200)throw Error('stuck '+S.phase);S=JSON.parse(JSON.stringify(S));let e;
  if(S.phase==='draft'){const c=S.films.filter(f=>f.o===null&&f.cost<S.st[0].cash-1);e=c.length&&(!M.own(S,0).length||r()<.9)?M.draft(S,c[r()*c.length|0].id):M.endDraft(S)}
  else if(S.phase==='trade'){if(r()<.4&&S.market.length){const m=S.market[r()*S.market.length|0];S.plan.bids[m.id]=m.cost*1.1}
   const p=S.films.filter(f=>M.canPoach(S,f));if(r()<.4&&p.length)S.plan.poach={film:p[r()*p.length|0].id,pct:1.5};
   if(S.offers.length&&r()<.5)M.answer(S,S.offers[0].film,r()<.5);e=M.closeTrades(S);if(e){S.plan.bids={};S.plan.poach=null}}
  else if(S.phase==='plan'){for(const f of M.own(S,0).filter(M.unreleased)){if(r()<.2)M.setDir(S,f.id,'aut');f.ins=r()<.2;if(f.date===null&&S.week<9)M.setDate(S,f.id,S.week+2);
    const t=M.targets(S,0,f);if(t.length&&(f.date===S.week||!(f.date<=S.week+1))&&r()<.7)S.plan.ctr={film:f.id,target:t[0].id}}
   const o=M.opening(S,0);if(o[0]&&S.st[0].blitz<3&&r()<.5)o[0].bz=true;e=M.lock(S);if(e){S.plan.ctr=null;for(const f of M.own(S,0)){if(M.unreleased(f)){f.bz=f.ins=false;f.dir=null}}}}
  else e=M.next(S);bad=!!e;if(e)refused[e]=(refused[e]||0)+1}}
if(!mix.length)console.log('human ok',refused);
