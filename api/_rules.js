/* Online league rules. Pure functions on a league object: no network or database here. */
const crypto=require('crypto');require('../public/engine.js');const M=globalThis.Mogul;
const H=36e5,PACE={party:5*6e4,sprint:12*H,classic:84*H},MAX=8;
const hash=t=>crypto.createHash('sha256').update(String(t)).digest('hex');
const err=(m,status)=>{throw Object.assign(new Error(m),{user:true,status})};
const code=()=>Array.from(crypto.randomBytes(6),b=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b%31]).join('');
const BAD=/fuck|shit|cunt|nigg|fagg|rape|hitler|nazi|porn|bitch|whore|slut/i;
function cleanName(n){n=String(n??'').normalize('NFKC').replace(/[^\p{L}\p{N} .'&-]/gu,'').replace(/\s+/g,' ').trim().slice(0,22);if(n.length<2)err('Your studio needs a name of at least 2 letters');if(BAD.test(n.replace(/[^\p{L}]/gu,'')))err('Please pick another studio name');return n}
function create(name,pace,open){const L={v:1,code:code(),pace:Object.hasOwn(PACE,pace)?pace:'party',open:!!open,phase:'lobby',seats:[],S:null,season:0,deadline:null};return{L,token:join(L,name)}}
function join(L,name){if(L.phase!=='lobby')err('That league has already started');if(L.seats.length>=MAX)err('That league is full');name=cleanName(name);
 if(L.seats.some(s=>s.name.toLowerCase()===name.toLowerCase()))err('Another studio in this league has that name');const token=crypto.randomBytes(24).toString('base64url');L.seats.push({name,key:hash(token),bot:false,ready:false,missed:0,titles:0});return token}
const seatOf=(L,t)=>{const k=hash(t);return L.seats.findIndex(s=>!s.bot&&s.key===k)};
const humans=L=>L.seats.filter(s=>!s.bot);
const away=s=>s.missed>=2;
/* The real seed is random and never leaves the server: the engine is public, so a known seed would reveal every critic score. */
function season(L,now){L.season++;L.S=M.newGame({seed:crypto.randomBytes(16).toString('hex'),humans:L.seats.map(s=>s.name)});L.phase='play';flags(L);step(L,now)}
function flags(L){L.seats.forEach((s,i)=>{L.S.st[i].ai=s.bot||away(s)})}
function step(L,now){L.seats.forEach(s=>s.ready=false);L.deadline=now+PACE[L.pace]}
/* Moves the league on when every active manager is ready or time is up. */
function advance(L,now){if(L.phase!=='play')return false;const h=humans(L);if(!h.length)return false;
 const act=h.filter(s=>!away(s)),all=act.length>0&&act.every(s=>s.ready),late=now>=L.deadline,S=L.S;
 if(S.phase==='final'){if(all||late&&h.some(s=>s.ready)){season(L,now);return true}return false}
 if(!all&&!late)return false;
 for(const s of h)s.missed=s.ready?0:s.missed+1;flags(L);
 if(S.phase==='draft')M.runWish(S);else if(S.phase==='trade')M.closeTrades(S,true);else{M.lock(S,true);M.next(S)}
 if(S.phase==='final'){const w=L.seats[S.final[0].i];if(w)w.titles++;h.forEach(s=>s.missed=0);flags(L)}
 step(L,now);return true}
function act(L,i,b,now){const st=L.seats[i],S=L.S,op=b.op;
 if(op==='leave'){if(L.phase==='lobby')L.seats.splice(i,1);else{st.bot=true;st.key='';S.st[i].ai=true}return}
 if(op==='start'){if(i!==0)err('Only the host can start the league');if(L.phase!=='lobby')err('The league has already started');return season(L,now)}
 if(L.phase==='lobby')err('The league has not started yet');
 if(st.missed){st.missed=0;S.st[i].ai=false}
 if(b.season!==L.season||b.phase!==S.phase||b.week!==S.week)err('The league has moved on. Your screen is up to date now.',409);
 if(op==='back')return;
 if(op==='ready'){if(b.v){const e=S.phase==='draft'?!S.wish[i].length&&'Add films to your wishlist first.':S.phase==='trade'?M.checkTrade(S,i):S.phase==='plan'?M.checkPlan(S,i):0;if(e)err(e)}st.ready=!!b.v;return}
 if(st.ready)err('Unlock your moves first');
 const m=b.m&&typeof b.m==='object'?b.m:{},e=M.move(S,i,String(op),m);if(e)err(e)}
/* What one manager may see. Their own seat becomes seat 0, and everything still secret is left out. */
const pub=f=>({id:f.id,t:f.t,k:f.k,g:f.g,cost:f.cost,P:f.P,mu:f.mu,o:f.o,paid:f.paid,prot:f.prot,opened:f.opened});
function view(L,i,now){const p=x=>x===null||x===undefined?x:x===i?0:x===0?i:x,order=Array.from({length:8},(_,k)=>p(k)),seats=L.seats.map((s,j)=>({name:s.name,bot:s.bot,ready:s.ready,away:away(s),titles:s.titles,me:j===i}));
 const v={code:L.code,pace:L.pace,open:L.open,phase:L.phase,host:i===0,seats,season:L.season,left:L.deadline?Math.max(0,L.deadline-now):null};const S=L.S;if(!S)return v;
 const films=S.films.map(f=>{const mine=f.o===i,out=f.opened!==null,leak=S.phase!=='draft'&&S.ev===4&&f.date===S.week+1&&S.week>1,pubDate=S.week>1&&f.date!==null&&f.date<=S.week+1;
  const x=out?{...f}:{...pub(f),date:mine||pubDate?f.date:null,dir:mine?f.dir:null,ins:mine&&f.ins,bz:mine&&f.bz,cum:0,base:0,rev:0};
  if(leak&&!out&&f.o!==null)x.C=f.C;for(const k of['luck','coin','sell','A','wantBz'])delete x[k];x.o=p(f.o);return x});
 const perm=a=>order.map(k=>a[k]),r=S.res,pl=S.phase!=='draft'&&M.plan(S,i);
 v.S={v:1,multi:true,seed:L.code,week:S.week,phase:S.phase,done:S.done,ev:S.ev,evT:S.evT??null,deck:S.deck.map((d,k)=>k===S.week&&d===3?3:-1),films,
  market:S.market.map(f=>({...pub(f)})),news:S.news.filter(n=>typeof n==='string'||n.to===i).map(n=>n.t||n),
  offers:S.offers.filter(b=>S.films[b.film].o===i).map(b=>({film:b.film,pct:b.pct,from:p(b.from)})),
  pend:S.pend.filter(b=>b.from===i||S.films[b.film].o===i).map(b=>({film:b.film,pct:b.pct,price:b.price,from:p(b.from),yes:S.films[b.film].o===i?b.yes:undefined})),
  sold:!!(i?(S.soldBy||{})[i]:S.sold),stand:i?S.st[i].stand||0:S.stand,plan:pl||{bids:{}},wish:[S.wish[i]],picks:S.picks.map(([a,f])=>[p(a),f]),
  fix:S.fix&&S.fix.map(x=>x.map(p)),awards:S.awards,
  st:order.map((k,id)=>{const s=S.st[k],o={id,name:s.name,col:s.col,ai:s.ai,pts:s.pts,w:s.w,l:s.l,awards:s.awards,best:s.best,nw:M.worth(S,k,S.phase==='final'),deals:[],blitz:0,ctr:0,cash:0,loan:0,lastT:null};
   return k===i?{...o,deals:s.deals.map(p),blitz:s.blitz,ctr:s.ctr,cash:s.cash,loan:s.loan,lastT:p(s.lastT)}:o}),
  res:r&&{w:r.w,ev:r.ev,evT:r.evT,notes:r.notes,prem:r.prem,lines:r.lines.map(l=>({...l,o:p(l.o)})),ctr:r.ctr.map(c=>({...c,i:p(c.i)})),fix:r.fix.map(x=>x.map(p)),win:r.win.map(p),stream:perm(r.stream),score:perm(r.score),gross:perm(r.gross),top:perm(r.top)}};
 return v}
module.exports={PACE,create,join,seatOf,advance,act,view,humans,err};
