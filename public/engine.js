/* Box-Office Mogul rules engine. Pure logic, no DOM. Money is in millions of DC. */
(function(root){
const GENRES=['Action','Sci-Fi','Horror','Thriller','Comedy','Romance','Drama','Documentary','Animation','Musical'];
const PAIR=i=>i^1; // rival genres sit next to each other
const CLS={
 B:{name:'Blockbuster',cost:[2,3.4],pj:.56,mu:62,tilt:5,sd:8.7,luck:.22,s:.004,hold:.50,aw:0,ins:.06},
 I:{name:'Indie Darling',cost:[.7,1.3],pj:.44,mu:70,tilt:5,sd:10.9,luck:.22,s:.012,hold:.62,aw:8,ins:.05},
 S:{name:'Festival Sleeper',cost:[.3,.5],pj:.36,mu:64,tilt:7,sd:16.6,luck:.35,s:.012,hold:.60,aw:8,ins:.12}};
const DIRS={hit:{name:'Hitmaker',fee:.3,txt:'+10% opening'},aut:{name:'Auteur',fee:.2,txt:'+6 critic score'},wild:{name:'Wildcard',fee:.1,txt:'+18 or −14 critic score'}};
const EVENTS=[
 ['Viral Meme Surge','One film in theaters earns +50% this week.'],
 ['Director Scandal','One film in theaters loses 25% this week, unless its studio pays 150K.'],
 ["Surprise Critics' Prize",'The best-reviewed Indie or Sleeper in theaters gains +8 critic score and 250K.'],
 ['Holiday Weekend Boost','Every theatrical gross is up 30%.'],
 ['Review Embargo Leak',"True critic scores of next week's releases are public."],
 ['Heatwave Stay-Home','Theatrical grosses down 10%. Streaming payouts up 50%.'],
 ['Franchise Fatigue','Every Blockbuster earns 15% less this week.'],
 ['Midnight Madness','Horror and Thriller films earn +35% this week.'],
 ['Ticketing Outage','Every theatrical gross is down 20% this week.'],
 ['Festival Bidding War','Sell one unreleased Indie or Sleeper to the bank for 160% of its list price.'],
 ['Ad-Rate Spike','Blitz costs 50% more and release costs 25% more this week.'],
 ['Indie Tax Credit','The poorer half of the league receives 200K each.']];
const WORDS=[
 [['Redline','Hammerfall','Concrete','Voltage','Ironclad','Backdraft','Outrider','Gravel'],['Verdict','Convoy','Bastion','Protocol Nine','Brigade','Standoff','Payload','Overrun']],
 [['Cobalt','Orbit','Parallax','Ninth','Static','Lunar','Helium','Vector'],['Harvest','Colony','Tide','Archive','Engine','Custodian','Echo Bay','Frontier']],
 [['Hollow','Mourning','Crooked','Wicker','Cellar','Ashen','Pale','Bramble'],['Nursery','Orchard','Lullaby','Parish','Tenant','Staircase','Visitor','Well']],
 [['Second','Glass','Borrowed','Silent','Marked','Paper','Seventh','Cold'],['Alibi','Ledger','Passenger','Motive','Informant','Keyhole','Ransom Note','Witness Room']],
 [['My Terrible','Totally','Accidental','Grandpa’s','Extra','Slightly','Overbooked','Professional'],['Llama','Honeymoon Suite','Mayor','Karaoke','Potluck','Bridesdog','Roommates','Illegal Bakery']],
 [['Letters to','Autumn in','Meet Me at','Dancing by','Forever','Postcards from','Almost','Sunday with'],['Lisboa Street','Marigold','Platform Six','the Lighthouse','Juniper','Elio & June','Rosewater','the Night Market']],
 [['The Weight of','What We Owe','Winter for','The Last','Quiet','Inheriting','A Season of','Beneath'],['Salt','the River','Ferryman','Hands','Marguerite','Small Hours','Unpaid Bills','the Orchard']],
 [['Inside the','Saving','The Secret Life of','Chasing','Counting','Life After','Keepers of','Thirty Days of'],['Glaciers','Bees','Night Trains','Sourdough','the Deep Reef','Pigeons','Vinyl','Kelp']],
 [['Captain','Pip and the','Princess','Bubbles the','Tiny','Sir','Zuzu and the','The Brave'],['Turnip','Cloud Whale','Waffles','Moon Snail','Teapot','Hedgehog','Paper Dragon','Sock Goblin']],
 [['Broadway','Tap','Velvet','Midnight','Encore','Brass','Neon','Sequin'],['Serenade','Avenue','Understudy','Jukebox','Shoes','Overture','Matinee','Chorus']]];
const RIVALS=[
 {name:'Goliath Nine',mix:'BBBSS',agg:.5,col:'#e4572e'},{name:'Moth & Flame',mix:'IIIIIII',agg:.25,col:'#7b5ea7'},
 {name:'Saltwater Reel',mix:'BBIISS',agg:.4,col:'#2f7fc1'},{name:'Paper Lantern',mix:'BIIIISSS',agg:.3,col:'#d98a00'},
 {name:'Brassbound',mix:'BBISSSS',agg:.7,col:'#8a6b3d'},{name:'Low Tide Films',mix:'BIIISS',agg:.35,col:'#4b7f52'},
 {name:'Halcyon Ox',mix:'BBIISS',agg:.6,col:'#c13c78'}];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function hash(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function mk(o){ // generator whose state lives in o.r, so a saved game resumes exactly
 const u=()=>{o.r=(o.r+0x6D2B79F5)|0;let t=Math.imul(o.r^o.r>>>15,1|o.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 return{u,n:(m,s)=>m+s*Math.sqrt(-2*Math.log(1-u()))*Math.cos(6.283185307*u()),i:n=>Math.floor(u()*n),
  p:a=>a[Math.floor(u()*a.length)],sh(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(u()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}}}
const R=S=>mk(S);
function makeFilm(r,k,id,used){
 const c=CLS[k],g=r.i(10);let t;do{t=r.p(WORDS[g][0])+' '+r.p(WORDS[g][1])}while(used[t]);used[t]=1;
 const cost=Math.round((c.cost[0]+r.u()*(c.cost[1]-c.cost[0]))*100)/100,mu=r.n(c.mu,c.tilt);
 return{id,t,k,g,cost,P:cost*c.pj*(.92+.16*r.u()),mu,C:clamp(r.n(mu,c.sd),20,98),
  luck:Math.exp(r.n(-c.luck*c.luck/2,c.luck)),coin:r.u()<.5?18:-14,sell:1.35+.5*r.u(),
  o:null,paid:0,date:null,dir:null,ins:false,bz:false,prot:false,opened:null,cum:0,base:0,open:0,hold:0,week:0,rev:0}}
/* Seat 0 keeps its plan on S itself (the solo save format); other human seats in an online league have their own. */
const plan=(S,i)=>i?S.plans[i]:S.plan;
const standOf=(S,i)=>i?S.st[i].stand||0:S.stand;
const human=(S,i)=>!S.st[i].ai;
const tell=(S,i,t)=>S.news.push({to:i,t});
const COLS=['#008f88','#d1495b','#3d6fd1','#e08a00','#7b4fb5','#4b8f3a','#b0578d','#5b6472'];
function newGame(opt){
 const seed=opt.seed||'PREMIERE',pr={r:hash(seed)},r=mk(pr),used={};
 const S={v:1,seed,r:hash(seed+'/play'),week:1,phase:'draft',films:[],market:[],news:[],offers:[],log:[],auto:!!opt.auto,stand:0};
 let id=0;const ks='B'.repeat(18)+'I'.repeat(30)+'S'.repeat(28);
 for(const k of ks)S.films.push(makeFilm(r,k,id++,used));
 S.stock=[];for(let w=0;w<8;w++)S.stock.push([0,1,2,3].map(()=>makeFilm(r,r.p(['B','I','I','S']),id++,used)));
 S.deck=r.sh(EVENTS.map((_,i)=>i)).slice(0,10);
 S.st=(opt.humans||[opt.name||'Your studio']).map((name,i)=>({name,col:COLS[i],ai:false,mix:'BIIIISSS',agg:.35})).concat(RIVALS.map(x=>({...x,ai:true}))).slice(0,8)
  .map((x,i)=>({...x,id:i,cash:10,pts:0,w:0,l:0,blitz:0,ctr:0,lastT:null,loan:0,awards:0,best:0,siph:0,hist:[],deals:[]}));
 if(opt.auto){S.st[0].ai=true;S.st[0].mix=opt.mix||'BIIIISSS';S.st[0].agg=.4}
 for(const s of S.st)if(s.ai||opt.humans)s.want=s.mix.split('');
 const seats=R(S).sh([0,1,2,3,4,5,6,7]);S.order=[];for(let k=0;k<8;k++)S.order.push(...(k%2?[...seats].reverse():seats));
 S.turn=0;S.round=R(S).sh([1,2,3,4,5,6,7]);S.picks=[];if(opt.humans){S.multi=true;S.wish=S.st.map(()=>[]);S.plans=S.st.map(()=>null);S.pend=[]}else runDraft(S);return S}
const own=(S,i)=>S.films.filter(f=>f.o===i);
const unreleased=f=>f.opened===null;
const inTheaters=(S,f)=>f.opened!==null&&S.done-f.opened<3;
function slots(S,i){return own(S,i).filter(f=>unreleased(f)||inTheaters(S,f)).length+(S.pend||[]).filter(b=>b.from===i).length}
function take(S,f,i,price){f.o=i;f.paid=price;S.st[i].cash-=price}
function aiPick(S,i){
 const s=S.st[i],r=R(S);if(!s.want.length)return null;
 let k=s.want.splice(s.want.includes('B')&&r.u()<.6?s.want.indexOf('B'):r.i(s.want.length),1)[0];
 const ok=f=>f.o===null&&s.cash-f.cost>=1.2;
 let c=S.films.filter(f=>f.k===k&&ok(f));if(!c.length)c=S.films.filter(f=>f.k!=='B'&&ok(f));if(!c.length)return null;
 const val=f=>f.P/f.cost/CLS[f.k].pj+(f.mu-CLS[f.k].mu)*.012-.03*S.films.filter(x=>x.o!==null&&x.g===f.g).length+r.n(0,.05);
 return c.map(f=>[val(f),f]).sort((a,b)=>b[0]-a[0])[0][1]}
function runDraft(S){
 while(S.turn<S.order.length){const i=S.order[S.turn];if(!S.st[i].ai&&!S.passed)return;
  if(S.st[i].ai){const f=aiPick(S,i);if(f){take(S,f,i,f.cost);S.picks.push([i,f.id])}}S.turn++}
 opening1(S)}
/* Online draft: every manager ranks a secret wishlist, then the snake runs at once. An empty list is drafted for you. */
const RESERVE=1.2;
function runWish(S){for(const i of S.order){let f;const w=S.wish[i];
  if(human(S,i)&&w.length){if(own(S,i).length<8)f=w.map(id=>S.films[id]).find(f=>f.o===null&&f.cost<=S.st[i].cash-RESERVE)}else f=aiPick(S,i);
  if(f){take(S,f,i,f.cost);S.picks.push([i,f.id])}}
 opening1(S)}
function opening1(S){S.done=0;for(const s of S.st)autoDate(S,s.id);
 for(const s of S.st)if(s.ai)aiPrep(S,s.id);
 startWeek(S)}
function draft(S,id){const f=S.films[id];if(S.phase!=='draft'||!f||f.o!==null)return'That film is gone.';
 if(f.cost>S.st[0].cash)return'You cannot afford that film.';take(S,f,0,f.cost);S.picks.push([0,id]);S.turn++;runDraft(S)}
function endDraft(S){if(!own(S,0).length)return'Draft at least one film first.';S.passed=true;runDraft(S)}
function autoDate(S,i){const fs=R(S).sh(own(S,i).filter(f=>unreleased(f)));fs.forEach((f,j)=>f.date=1+Math.floor(j*8/fs.length))}
function aiPrep(S,i){const r=R(S),fs=own(S,i);
 [...fs].sort((a,b)=>b.cost-a.cost).slice(0,2).forEach(f=>f.prot=true);
 [...fs].sort((a,b)=>b.P-a.P).slice(0,r.u()<.5?3:2).forEach(f=>f.wantBz=true);
 for(const f of fs){if(r.u()<.25&&fs.filter(x=>x.dir).length<2)f.dir={B:'hit',I:'aut',S:'wild'}[f.k];if(f.k==='B'&&r.u()<.3)f.ins=true}}
/* projected income still to come after week S.done */
function remaining(S,f){if(f.opened===null)return 0;const a=S.done-f.opened;let b=f.base,t=0;
 for(let n=a+1;n<=3;n++){b*=f.hold-(n===1&&f.bz?.1:0);t+=b}return t+.08*(f.cum+t)*Math.max(0,Math.min(4,7-a))}
const book=(S,f)=>unreleased(f)?f.paid:remaining(S,f);
function worth(S,i,final){if(S.st[i].nw!==undefined)return S.st[i].nw;let n=S.st[i].cash-S.st[i].loan;for(const b of S.pend||[])if(b.from===i)n+=b.price;for(const f of own(S,i))n+=unreleased(f)?(final?0:f.paid):.5*remaining(S,f);return n}
function table(S){return S.st.map(s=>({s,nw:worth(S,s.id,S.phase==='final')})).sort((a,b)=>b.nw-a.nw||b.s.pts-a.s.pts||b.s.awards-a.s.awards||b.s.best-a.s.best||avgC(S,b.s.id)-avgC(S,a.s.id)||a.s.blitz-b.s.blitz)}
function avgC(S,i){const f=own(S,i).filter(f=>!unreleased(f));return f.length?f.reduce((a,x)=>a+x.C,0)/f.length:0}
function fixtures(S){const w=S.week;
 if(w>7){const t=table(S).map(x=>x.s.id);return[0,2,4,6].map(k=>[t[k],t[k+1]])}
 const a=S.round,q=w-1,rot=a.map((_,k)=>a[(k+q)%7]);return[[0,rot[0]],[rot[1],rot[6]],[rot[2],rot[5]],[rot[3],rot[4]]]}
function startWeek(S){
 const r=R(S),w=S.week;S.phase='trade';S.news=[];if(S.pend)settle(S);S.offers=[];const np=()=>({pr:false,ctr:null,bids:{},poach:null});S.plan=np();S.sold=false;if(S.plans)S.plans=S.st.map(np);S.soldBy={};
 S.ev=S.deck[w-1];S.evT=null;S.fix=fixtures(S);
 S.market=w<=8?S.stock[w-1]:[];
 const live=S.films.filter(f=>f.o!==null&&(inTheaters(S,f)||f.opened===null&&f.date===w));
 if((S.ev===0||S.ev===1)&&live.length)S.evT=r.p(live).id;
 if(S.ev===11){const t=table(S).slice(4);for(const x of t)x.s.cash+=.2;S.news.push('Indie Tax Credit paid 200K to '+t.map(x=>x.s.name).join(', ')+'.')}
 if(S.ev===9)for(const s of S.st)if(s.ai&&r.u()<.5){const c=own(S,s.id).filter(f=>unreleased(f)&&f.k!=='B'&&f.date!==w);if(c.length){const f=c.sort((a,b)=>a.mu-b.mu)[0];bankSell(S,f);S.news.push(s.name+' sold '+f.t+' to the bank.')}}
 if(w===9)nominate(S);
 // rivals' sealed poaching bids
 S.aiBids=[];
 for(const s of S.st)if(s.ai&&w<9&&r.u()<.28&&slots(S,s.id)<8){
  const c=S.films.filter(f=>f.o!==null&&f.o!==s.id&&unreleased(f)&&!f.prot&&f.date!==w&&!s.deals.includes(f.o));
  if(!c.length)continue;const f=r.p(c),pct=Math.round((1.25+.4*r.u())*20)/20;
  if(f.paid*pct<s.cash-1.5)S.aiBids.push({from:s.id,film:f.id,pct})}
 const best={};for(const b of S.aiBids)if(S.films[b.film]&&human(S,S.films[b.film].o)&&(!best[b.film]||b.pct>best[b.film].pct))best[b.film]=b;
 S.offers=Object.values(best)}
function nominate(S){const r=R(S),el=S.films.filter(f=>f.o!==null&&f.opened!==null&&f.opened<=8&&f.C>=70);
 for(const f of el)f.A=f.C+CLS[f.k].aw+clamp(f.opened-3,0,5)+r.n(0,4);
 el.sort((a,b)=>b.A-a.A);S.noms=el.slice(0,8).map(f=>f.id);S.elig=el.map(f=>f.id);
 for(const id of S.noms){const f=S.films[id];pay(S,f,.15);f.nom=true}
 S.news.push('Awards nominations are out: 150K for each of '+S.noms.length+' films.')}
function pay(S,f,v){S.st[f.o].cash+=v;f.rev+=v}
function clean(f){f.dir=null;f.ins=false;f.prot=false;f.wantBz=false}
function bankSell(S,f){S.st[f.o].cash+=1.6*f.cost;f.o=null;f.gone=true;clean(f)}
function dropCtr(S,i,f){const p=plan(S,i);if(p&&p.ctr&&p.ctr.film===f.id)p.ctr=null}
function playerBank(S,id,i=0){const f=S.films[id];if(S.ev!==9||(i?S.soldBy[i]:S.sold)||!f||f.o!==i||!unreleased(f)||f.k==='B')return'Not available.';dropCtr(S,i,f);bankSell(S,f);if(i)S.soldBy[i]=true;else S.sold=true;tell(S,i,'You sold '+f.t+' to the bank for 160% of list price.')}
function deal(S,b){const f=S.films[b.film],v=b.price||book(S,f)*b.pct,o=f.o,w=S.week;
 if(!b.price)S.st[b.from].cash-=v;S.st[o].cash+=v;S.st[b.from].deals.push(o);S.st[o].deals.push(b.from);f.o=b.from;f.paid=v;clean(f);
 if(unreleased(f)&&(f.date===null||f.date<w))f.date=Math.min(10,w+2);
 S.news.push(S.st[b.from].name+' bought '+f.t+' from '+S.st[o].name+' for '+fmt(v)+'.');return v}
function refuse(S,b){const f=S.films[b.film],v=.05*(b.price||book(S,f)*b.pct);S.st[b.from].cash-=v;S.st[f.o].cash-=v;
 S.news.push(S.st[f.o].name+' refused '+S.st[b.from].name+'’s '+Math.round(b.pct*100)+'% bid for '+f.t+'. Both pay a '+fmt(v)+' fee.')}
/* A bid between two human managers waits, with the money held, while the owner decides during the planning step. */
function settle(S){const all=S.pend;S.pend=[];for(const b of all){const f=S.films[b.film],o=f.o,yes=b.yes??(human(S,o)?standOf(S,o)>0&&b.pct>=standOf(S,o):b.pct>=f.sell);
  if(!unreleased(f)||S.st[b.from].deals.includes(o)||yes&&slots(S,b.from)>=8){S.st[b.from].cash+=b.price;tell(S,b.from,'Your bid for '+f.t+' could not go through and is refunded.');continue}
  if(yes)deal(S,b);else{S.st[b.from].cash+=b.price;refuse(S,b)}}}
const offersFor=(S,i)=>S.phase==='plan'?(S.pend||[]).filter(b=>S.films[b.film].o===i):S.offers.filter(b=>S.films[b.film].o===i);
function answer(S,id,yes,i=0){const b=offersFor(S,i).find(b=>b.film===id);if(!b)return'That offer is gone.';
 if(S.phase==='plan'){b.yes=!!yes;return}
 S.offers=S.offers.filter(x=>x!==b);S.aiBids=S.aiBids.filter(x=>x.film!==id);yes?deal(S,b):refuse(S,b)}
function canPoach(S,f,i=0){return f.o!==null&&f.o!==i&&!f.prot&&!S.st[i].deals.includes(f.o)&&(S.multi&&human(S,f.o)?unreleased(f)&&f.date!==S.week:unreleased(f)||inTheaters(S,f))}
function checkTrade(S,i=0){const p=plan(S,i);let need=0,n=0;for(const id in p.bids){need+=p.bids[id];n++}
 if(p.poach){const f=S.films[p.poach.film];if(!f||!canPoach(S,f,i))return'That film can no longer be poached.';need+=book(S,f)*p.poach.pct;n++}
 if(n&&need>S.st[i].cash)return'Your bids add up to more than your cash.';if(n&&n+slots(S,i)>8)return'You do not have enough free film slots for all these bids.'}
function closeTrades(S,force){ // market auction, then poaching bids
 if(S.phase!=='trade')return;const r=R(S),hs=S.st.filter(s=>!s.ai).map(s=>s.id);
 for(const i of hs){const e=checkTrade(S,i);if(e){if(!force)return e;plan(S,i).poach=null;if(checkTrade(S,i))plan(S,i).bids={};tell(S,i,'Some of your bids were dropped: '+e)}}
 while(S.offers.length){const b=S.offers[0],o=S.films[b.film].o;answer(S,b.film,human(S,o)?standOf(S,o)>0&&b.pct>=standOf(S,o):b.pct>=S.films[b.film].sell,o)}
 for(const m of S.market){const bids=[];
  for(const s of S.st)if(s.ai&&slots(S,s.id)<8&&s.cash>2.5+m.cost*1.3&&r.u()<.3)bids.push([m.cost*(1+.25*r.u()),s.id]);
  for(const i of hs){const v=plan(S,i).bids[m.id];if(v>=m.cost-1e-9)bids.push([v,i])}
  if(bids.length){r.sh(bids).sort((a,b)=>b[0]-a[0]);const[v,i]=bids[0];const f={...m,id:S.films.length};S.films.push(f);take(S,f,i,v);
   f.date=S.st[i].ai?Math.min(10,S.week+2+r.i(2)):Math.min(10,S.week+2);if(S.week>8)f.date=null;
   S.news.push(S.st[i].name+' won '+f.t+' at auction for '+fmt(v)+'.')}}
 const all=S.aiBids.filter(b=>S.films[b.film].o!==null&&S.films[b.film].o!==b.from);for(const i of hs)if(plan(S,i).poach)all.push({from:i,...plan(S,i).poach});
 const by={};for(const b of all)if(!by[b.film]||b.pct>by[b.film].pct)by[b.film]=b;
 for(const i of hs){const q=plan(S,i).poach;if(q&&by[q.film].from!==i)tell(S,i,'You were outbid for '+S.films[q.film].t+'. Your bid is refunded.')}
 for(const b of Object.values(by)){const f=S.films[b.film],o=f.o;
  if(S.st[b.from].deals.includes(o)||slots(S,b.from)>=8||S.st[b.from].cash<book(S,f)*b.pct){if(human(S,b.from))tell(S,b.from,'Your bid for '+f.t+' could not go through.');continue}
  if(human(S,o)){if(human(S,b.from)&&canPoach(S,f,b.from)){const price=book(S,f)*b.pct;S.st[b.from].cash-=price;S.pend.push({from:b.from,film:f.id,pct:b.pct,price});tell(S,b.from,'Your bid for '+f.t+' is with '+S.st[o].name+'. You will hear back next week.')}continue}
  (b.pct>=(unreleased(f)?f.sell:1.3))?deal(S,b):refuse(S,b)}
 for(const f of S.films)if(f.o!==null&&S.st[f.o].ai&&unreleased(f)&&f.date===null&&S.week<9)f.date=S.week+2;
 S.phase='plan'}
const bzCost=(S,i,f)=>f.P*[.6,.75,.9][S.st[i].blitz]*(S.ev===10?1.5:1);
const relCost=(S,f)=>f.cost*.1*(S.ev===10?1.25:1);
const insCost=f=>f.cost*CLS[f.k].ins;
const openers=(S)=>S.films.filter(f=>f.o!==null&&unreleased(f)&&f.date===S.week);
function setDate(S,id,d,i=0){const f=S.films[id];if(!f||f.o!==i||!unreleased(f))return'That film is not available.';if(S.week>1&&f.date!==null&&f.date<=S.week+1)return'That date is already public.';
 if(d!==null&&(!Number.isInteger(d)||d<1||d>10))return'Choose a week from 1 to 10.';
 if(d!==null&&S.week>1&&d<S.week+2)return'Dates must be set two weeks ahead.';f.date=d;f.bz=false;dropCtr(S,i,f)}
function setDir(S,id,d,i=0){const f=S.films[id];if(!f||f.o!==i||!unreleased(f))return'That film is not available.';if(d&&!Object.hasOwn(DIRS,d))return'Unknown director.';if(d&&own(S,i).filter(x=>x.dir&&x.id!==id).length>=2)return'You can hire two directors per season.';f.dir=d||null}
/* targets a film of mine could counter this week */
function targets(S,i,f){if(S.week===1||S.st[i].ctr>=3)return[];
 return openers(S).filter(x=>x.o!==i&&x.g===PAIR(f.g)&&S.st[i].lastT!==x.o)}
function opening(S,i){const c=human(S,i)&&plan(S,i).ctr;return own(S,i).filter(f=>unreleased(f)&&(f.date===S.week||c&&c.film===f.id))}
function bill(S,i=0){const op=opening(S,i),p=plan(S,i),base=op.reduce((a,f)=>a+relCost(S,f),0);let ex=0;
 for(const f of op){if(f.bz)ex+=bzCost(S,i,f);if(f.ins)ex+=insCost(f);if(f.dir)ex+=DIRS[f.dir].fee}
 if(p.ctr)ex+=.15;if(p.pr)ex+=.15;return{base,ex,total:base+ex}}
function checkPlan(S,i=0){const b=bill(S,i);if(b.ex>0&&b.total>S.st[i].cash+1e-9)return'You cannot afford this plan. Drop an extra or take the loan.'}
function loan(S,i=0){const s=S.st[i];if(s.loan)return'You have already used your loan.';s.cash+=1;s.loan=1.25}
/* Every choice a human makes goes through here, in solo play and on the league server. Returns an error text or nothing. */
function move(S,i,op,b){const f=Number.isInteger(b.film)?S.films[b.film]:null,p=plan(S,i),mine=f&&f.o===i&&unreleased(f),T=S.phase==='trade',L=S.phase==='plan',no='That film is not available.';
 if(op==='wish'){if(!S.multi||S.phase!=='draft')return'The draft is over.';const w=b.ids;if(!Array.isArray(w)||w.length>30||new Set(w).size!==w.length||!w.every(x=>Number.isInteger(x)&&S.films[x]))return'That wishlist is not valid.';S.wish[i]=w;return}
 if(!T&&!L)return'That is not possible right now.';
 if(op==='answer')return answer(S,b.film,b.yes,i);if(op==='bank')return playerBank(S,b.film,i);if(op==='loan')return loan(S,i);
 if(op==='stand'){if(![0,1.3,1.45,1.6].includes(b.v))return'Unknown level.';if(i)S.st[i].stand=b.v;else S.stand=b.v;return}
 if(op==='prot'){if(!mine)return no;if(b.on&&!f.prot&&own(S,i).filter(x=>x.prot&&unreleased(x)).length>=2)return'You can protect two films at a time.';f.prot=!!b.on;return}
 if(T){
  if(op==='bid'){const m=S.market.find(m=>m.id===b.film);if(!m)return no;if(!b.v){delete p.bids[m.id];return}if(!Number.isFinite(b.v)||b.v<m.cost-1e-9){delete p.bids[m.id];return'The minimum bid is '+fmt(m.cost)+'.'}p.bids[m.id]=Math.round(b.v*1000)/1000;return}
  if(op==='poach'){if(b.film===null){p.poach=null;return}if(!f||!canPoach(S,f,i))return'That film cannot be poached.';if(!(b.pct>=1.25&&b.pct<=2))return'Bids run from 125% to 200%.';p.poach={film:f.id,pct:b.pct};return}}
 if(L){
  if(op==='date')return setDate(S,b.film,b.v,i);if(op==='dir')return setDir(S,b.film,b.v,i);
  if(op==='ins'){if(!mine)return no;f.ins=!!b.on;return}
  if(op==='pr'){if(S.ev!==1||S.evT===null||S.films[S.evT].o!==i)return'There is no scandal at your studio.';p.pr=!!b.on;return}
  if(op==='blitz'){if(!mine||!opening(S,i).includes(f))return'Only a film opening this week can have a Blitz.';if(b.on&&S.st[i].blitz>=3)return'You have used all three Blitzes.';own(S,i).forEach(x=>{if(unreleased(x))x.bz=false});f.bz=!!b.on;return}
  if(op==='ctr'){const old=p.ctr;if(old&&S.films[old.film].date!==S.week)S.films[old.film].bz=false;p.ctr=null;if(b.film===null)return;
   if(!mine||f.date!==null&&f.date!==S.week&&f.date<=S.week+1)return'That film cannot open this week.';if(!targets(S,i,f).some(t=>t.id===b.target))return'That is not a valid target.';p.ctr={film:f.id,target:b.target};return}}
 return'That is not possible right now.'}
function lock(S,force){
 if(S.phase!=='plan')return;const r=R(S),w=S.week,ev=S.ev,hs=S.st.filter(s=>!s.ai).map(s=>s.id);
 for(const i of hs)if(checkPlan(S,i)){if(!force)return checkPlan(S,i);plan(S,i).ctr=null;plan(S,i).pr=false;for(const f of opening(S,i)){f.bz=f.ins=false;f.dir=null}}
 const ctr=[];const res={w,ev,evT:S.evT,lines:[],notes:[],fix:S.fix,prem:[]};
 for(const i of hs)if(plan(S,i).ctr)ctr.push({i,...plan(S,i).ctr});
 for(const s of S.st)if(s.ai){
  const fs=own(S,s.id).filter(f=>unreleased(f)&&(f.date===w||f.date===null||f.date>w+1));let best=null;
  for(const f of fs)for(const t of targets(S,s.id,f))if(t.P>.6&&(!best||t.P>best.p))best={film:f.id,target:t.id,p:t.P};
  if(best&&s.cash>.8&&r.u()<s.agg*.6)ctr.push({i:s.id,film:best.film,target:best.target})}
 for(const c of ctr){const s=S.st[c.i];S.films[c.film].date=w;s.cash-=.15;s.ctr++;s.lastT=S.films[c.target].o}
 const op=openers(S);
 for(const s of S.st)if(s.ai){const f=op.filter(f=>f.o===s.id&&f.wantBz).sort((a,b)=>b.P-a.P)[0];
  if(f&&s.blitz<3&&s.cash>bzCost(S,s.id,f)+.5&&r.u()<(ev===10?.2:.85))f.bz=true}
 let T=S.evT!==null?S.films[S.evT]:null,pr=false;
 if(ev===1&&T&&T.o!==null){const g=unreleased(T)?T.P:T.base*T.hold;if(S.st[T.o].ai?g*.25>.15:plan(S,T.o).pr){S.st[T.o].cash-=.15;pr=true;res.notes.push(S.st[T.o].name+' paid 150K to bury the scandal around '+T.t+'.')}}
 const gross=S.st.map(()=>0),top=S.st.map(()=>0);
 for(const f of op){const s=S.st[f.o],c=CLS[f.k];let x=relCost(S,f);
  if(f.dir)x+=DIRS[f.dir].fee;if(f.ins)x+=insCost(f);if(f.bz){x+=bzCost(S,f.o,f);s.blitz++}s.cash-=x;f.rev-=x;
  f.opened=w;if(f.dir==='aut')f.C+=6;if(f.dir==='wild')f.C+=f.coin;f.C=clamp(f.C,20,98)}
 const show=S.films.filter(f=>f.o!==null&&f.opened!==null&&w-f.opened<4);
 if(ev===2){const f=show.filter(f=>f.k!=='B').sort((a,b)=>b.C-a.C)[0];if(f){f.C=Math.min(98,f.C+8);pay(S,f,.25);res.evT=f.id;res.notes.push(f.t+' won the critics’ prize for '+S.st[f.o].name+'.')}}
 for(const f of show)f.hold=clamp(CLS[f.k].hold+.005*(f.C-60),.3,.85);
 for(const f of show){const a=w-f.opened,c=CLS[f.k];let m=1;
  if(a===0){const n=S.films.filter(x=>x!==f&&x.opened!==null&&x.g===f.g&&w-x.opened<3).length;f.fat=n===0?1.05:Math.max(.68,1-.08*(n-1));
   let x=f.P*f.luck*(1+c.s*(f.C-60))*f.fat*(f.dir==='hit'?1.1:1);f.brk=f.k==='S'&&f.C>=80;if(f.brk)x*=2.5;x=Math.max(x,.1*f.P);f.base=x;
   if(x<.7*f.P){f.flop=true;if(f.ins){pay(S,f,.4*f.cost);res.notes.push('Flop insurance paid '+S.st[f.o].name+' '+fmt(.4*f.cost)+' for '+f.t+'.')}}
  }else f.base*=f.hold-(a===1&&f.bz?.1:0);
  if(ev===0&&f===T)m=1.5;if(ev===1&&f===T&&!pr)m=.75;if(ev===3)m=1.3;if(ev===5)m=.9;if(ev===6&&f.k==='B')m=.85;if(ev===7&&(f.g===2||f.g===3))m=1.35;if(ev===8)m=.8;
  f.week=f.base*m*(a===0&&f.bz?2:1);f.siph=0;f.gain=0;if(a===0)res.prem.push(f.id)}
 // counter-programming: after Blitz, each target loses at most 35%
 const raw={};for(const f of show)raw[f.id]=f.week;const hits={};
 for(const c of ctr){const f=S.films[c.film],t=S.films[c.target];c.back=f.C<=t.C-15;if(!c.back)hits[t.id]=(hits[t.id]||0)+.2}
 res.ctr=[];
 for(const c of ctr){const f=S.films[c.film],t=S.films[c.target];
  if(c.back){const v=.1*raw[f.id];f.siph+=v;t.gain+=v;res.ctr.push({...c,v});res.notes.push(S.st[c.i].name+'’s '+f.t+' backfired against '+t.t+' and lost '+fmt(v)+'.')}
  else{const v=raw[t.id]*.2*Math.min(1,.35/hits[t.id]);t.siph+=v;f.gain+=.6*v;S.st[c.i].siph+=v;res.ctr.push({...c,v});res.notes.push(S.st[c.i].name+'’s '+f.t+' siphoned '+fmt(v)+' from '+S.st[t.o].name+'’s '+t.t+'.')}}
 for(const f of show){f.week-=f.siph;f.cum+=f.week;const v=f.week+f.gain;pay(S,f,v);gross[f.o]+=v;top[f.o]=Math.max(top[f.o],f.C);
  if(f.opened===w){f.open=f.week;S.st[f.o].best=Math.max(S.st[f.o].best,f.week)}
  res.lines.push({id:f.id,o:f.o,v,a:w-f.opened})}
 res.stream=S.st.map(()=>0);
 for(const f of S.films)if(f.o!==null&&f.opened!==null&&w-f.opened>=4&&w-f.opened<8){const v=.08*f.cum*(ev===5?1.5:1);pay(S,f,v);res.stream[f.o]+=v}
 res.score=gross.map((g,i)=>g*100+top[i]);res.gross=gross;res.top=top;S.done=w;
 res.win=S.fix.map(([a,b])=>{const d=res.score[a]-res.score[b];const v=Math.abs(d)<1e-9?(worth(S,a)<=worth(S,b)?a:b):d>0?a:b,l=v===a?b:a;S.st[v].cash+=.2;S.st[v].pts+=3;S.st[v].w++;S.st[l].l++;return v});
 for(const s of S.st)s.cash-=.05;
 for(const s of S.st)s.hist.push(worth(S,s.id));
 for(const s of S.st)if(s.ai&&s.cash<0&&!s.loan){s.cash+=1;s.loan=1.25}
 S.res=res;S.log.push({w,ev,gross:gross[0],win:res.win.includes(0)});S.phase='results'}
function next(S){if(S.phase!=='results')return;if(S.week===10)return finale(S);S.week++;startWeek(S)}
function finale(S){const F=id=>S.films[id],aw=S.awards=[];const give=(n,f,v)=>{if(f){pay(S,f,v);S.st[f.o].awards++;aw.push([n,f.id,v])}};
 const el=(S.elig||[]).map(F).filter(f=>f.o!==null);
 give('Best Picture',el[0],1.2);give('Grand Jury Prize',el[1],.6);give('Best Indie or Sleeper',el.find(f=>f.k!=='B'),.5);
 give('Audience Award',S.films.filter(f=>f.o!==null&&f.opened!==null&&f.C>=60).sort((a,b)=>b.cum-a.cum)[0],.6);
 S.phase='final';S.final=table(S).map(x=>({i:x.s.id,nw:x.nw,pts:x.s.pts}))}
function fmt(m){const a=Math.abs(m),s=m<0?'−':'';return a>=.9995?s+(a).toFixed(2)+'M':s+Math.round(a*1000)+'K'}
root.Mogul={GENRES,PAIR,CLS,DIRS,EVENTS,newGame,draft,endDraft,own,unreleased,inTheaters,slots,remaining,book,worth,table,answer,canPoach,closeTrades,bzCost,relCost,insCost,openers,setDate,setDir,move,runWish,checkTrade,checkPlan,offersFor,plan,targets,opening,bill,loan,lock,next,playerBank,fmt,avgC};
})(typeof window!=='undefined'?window:globalThis);
