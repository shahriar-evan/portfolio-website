// Coins, gear and the shop. No drawing of the match here.
// Items marked web are open in the browser trial; everything is open in the Android app.
export const APP=!!window.FlStore;
export const ITEMS={
 bat:[
  {id:'club',n:'Club Willow',a:0,b:0,web:1,skin:{name:'CLUB',c1:'#b8323c',c2:'#23303c',art:'plain'}},
  {id:'storm',n:'Storm',coins:1500,a:2,b:1,web:1,skin:{name:'STORM',c1:'#2f7de0',c2:'#0d1c3a',art:'edge'}},
  {id:'level',n:'Dead Level',coins:3000,a:1,b:3,skin:{name:'LEVEL',c1:'#1f9a63',c2:'#10261d',art:'plain',wood:'#efdcae'}},
  {id:'comet',n:'Comet',coins:6000,a:4,b:2,skin:{name:'COMET',c1:'#ff7a1f',c2:'#241a2c',art:'flame'}},
  {id:'titan',n:'Titan',coins:12000,sku:'bat_titan',usd:.99,a:4,b:4,skin:{name:'TITAN',c1:'#7a3ff0',c2:'#160d30',art:'full'}},
  {id:'crown',n:'Crown',coins:24000,sku:'bat_crown',usd:1.99,a:5,b:5,skin:{name:'CROWN',c1:'#d9a83c',c2:'#14161c',art:'full'}}],
 ball:[
  {id:'county',n:'County',a:0,b:0,web:1,trail:['#ffe9b0','#ffd166']},
  {id:'seamer',n:'Seamer',coins:1200,a:1,b:2,web:1,trail:['#d4f0ff','#5db8ff']},
  {id:'turner',n:'Turner',coins:2500,a:3,b:1,trail:['#d9ffd6','#4fd06a']},
  {id:'viper',n:'Viper',coins:5000,a:3,b:3,trail:['#f0ffb8','#a6e020']},
  {id:'nova',n:'Nova',coins:10000,sku:'ball_nova',usd:.99,a:4,b:4,trail:['#ffd9ff','#d45cff']},
  {id:'inferno',n:'Inferno',coins:20000,sku:'ball_inferno',usd:1.99,a:5,b:5,trail:['#ffe2a0','#ff5a1f']}],
 kit:[
  {id:'classic',n:'Classic',web:1},{id:'stripes',n:'Stripes',coins:800,web:1},{id:'hoops',n:'Hoops',coins:1500},{id:'sash',n:'Sash',coins:2500},{id:'fade',n:'Fade',coins:4000},
  {id:'bolt',n:'Bolt',coins:8000,sku:'kit_bolt',usd:.99},{id:'royal',n:'Royal Black',coins:16000,sku:'kit_royal',usd:1.99}],
 ground:[
  {id:'arena',n:'Floodlight Arena',web:1,d:'Two tiers and six towers'},{id:'hill',n:'Green Hill',coins:3000,d:'Grass banks, trees and a pavilion'},{id:'harbour',n:'Harbour Oval',coins:6000,d:'Sails, palms and the sea'},
  {id:'dome',n:'Royal Dome',coins:12000,sku:'ground_dome',usd:.99,d:'Three tiers under a ring of light'},{id:'desert',n:'Desert Crown',coins:24000,sku:'ground_desert',usd:1.99,d:'Bronze spikes over the dunes'}]};
export const PACKS=[{sku:'coins_5000',coins:5000,usd:.99},{sku:'coins_12000',coins:12000,usd:1.99}];
export const TABS={bat:'Bats',ball:'Balls',kit:'Kits',ground:'Stadiums',coins:'Coins'},STATS={bat:['Power','Timing'],ball:['Movement','Bite']},UP=[300,600,1000,1600,2400];
const all=Object.entries(ITEMS).flatMap(([k,a])=>a.map(i=>({...i,k})));
export const usd=n=>'$'+n.toFixed(2),num=n=>n.toLocaleString('en-US');

export function wallet(store,save){
 const def={bat:'club',ball:'county',kit:'classic',ground:'arena'};
 store.coins=Math.max(0,Math.floor(+store.coins||0));store.own=store.own||{};store.use={...def,...store.use};store.lv=store.lv||{};store.tok=store.tok||[];
 for(const k in def){store.own[k]=[...new Set([def[k],...(store.own[k]||[])])].filter(i=>ITEMS[k].some(q=>q.id===i));if(!store.own[k].includes(store.use[k]))store.use[k]=def[k]}
 const item=(k,id)=>ITEMS[k].find(i=>i.id===id),w={item,has:(k,id)=>store.own[k].includes(id),using:k=>item(k,store.use[k]),level:(k,id)=>store.lv[k+':'+id]||0,
  open:i=>APP||!!i.web,
  /** Both numbers of an item, upgrades included, out of 10 */
  stats(k,id=store.use[k]){const i=item(k,id),l=w.level(k,id);return[i.a+l,i.b+l]},
  add(n){store.coins+=Math.round(n);save()},
  give(k,id){if(!w.has(k,id)){store.own[k].push(id);save()}},
  buy(k,id){const i=item(k,id);if(w.has(k,id)||!i.coins||store.coins<i.coins||!w.open(i))return false;store.coins-=i.coins;store.own[k].push(id);store.use[k]=id;save();return true},
  upCost:(k,id)=>UP[w.level(k,id)],
  upgrade(k,id){const c=w.upCost(k,id);if(!STATS[k]||!c||store.coins<c||!w.has(k,id))return false;store.coins-=c;store.lv[k+':'+id]=w.level(k,id)+1;save();return true},
  use(k,id){if(w.has(k,id)){store.use[k]=id;save()}},
  /** Google Play says this product is paid. Coins are counted once for each purchase token. */
  paid(sku,token){const p=PACKS.find(q=>q.sku===sku);if(p){if(store.tok.includes(token))return 0;store.tok.push(token);if(store.tok.length>200)store.tok.shift();store.coins+=p.coins;save();return p.coins}const i=all.find(q=>q.sku===sku);if(i&&!w.has(i.k,i.id)){store.own[i.k].push(i.id);save();return i}return 0},
  daily(){const d=new Date,k=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();return store.day!==k?k:null},
  claim(){const k=w.daily();if(!k)return false;store.day=k;store.coins+=100;save();return true}};
 return w}

/** Coins for one ball the person played. o: outcome, p: the batter's line after the ball */
export function ballCoins(o,bat,isOut,p,before){let n=0;if(bat){if(!o.wide&&!isOut)n+=o.runs+(o.rope?(o.runs===6?8:4):0);if(p){if(before<50&&p.r>=50)n+=50;if(before<100&&p.r>=100)n+=150}}else if(isOut)n+=25;else if(!o.runs&&!o.nb)n+=1;return n}
/** Bonus at the end. Only the share of the match the person really played counts. */
export function matchBonus(M,win,draw){const b=M.mode==='quick'?30:M.mode==='t20'?M.overs*20:M.mode==='odi'?M.overs*16:1200,balls=M.inn.reduce((n,i)=>n+i.balls,0),share=M.mode==='quick'?1:Math.min(1,(M.hand||0)/Math.max(1,balls));return Math.round(b*(win?1:draw?.4:.25)*[1,1.3,1.6][M.level]*share)}

export function shopUI({store,save,w,show,onUse,back,thumb}){
 const $=s=>document.querySelector(s),box=$('#shop');let tab='bat',sel=store.use.bat,note='',busy=false,prices={};
 const coin='<i class="cn" aria-hidden="true"></i>',price=i=>prices[i.sku]||usd(i.usd);
 const bar=(n,v,x)=>`<div class="st"><span>${n}</span><div role="img" aria-label="${n} ${v} of 10">${Array.from({length:10},(_,i)=>`<i class="${i<v?'on':i<x?'nx':''}"></i>`).join('')}</div></div>`;
 function detail(){if(tab==='coins')return`<h3>Coins</h3><p>You earn coins for runs, boundaries, wickets and results. A win pays more on Hard.</p><div class="pk">${PACKS.map(p=>`<button data-pay="${p.sku}" ${APP?'':'disabled'}><b>${coin}${num(p.coins)}</b><span>${APP?price(p):price(p)+' in the app'}</span></button>`).join('')}</div>${APP?'<p class="s">Paid once through Google Play. Items you buy with money can be restored on a new phone with the same account.</p><button class="alt" data-restore>Restore purchases</button>':'<p class="s">Payments work in the Android app. This website is a free trial.</p>'}`;
  const i=w.item(tab,sel),own=w.has(tab,sel),on=store.use[tab]===sel,S=STATS[tab],l=w.level(tab,sel),v=w.stats(tab,sel),c=own&&S&&w.upCost(tab,sel);let h=`<h3>${i.n}${l?` <em>Level ${l}</em>`:''}</h3>`;
  if(S)h+=bar(S[0],v[0],c?v[0]+1:0)+bar(S[1],v[1],c?v[1]+1:0);else h+=`<p>${tab==='kit'?'Your team wears it in T20 and ODI. Tests stay white.':i.d+'.'}</p>`;
  h+='<div class="bt">';if(own){h+=on?'<button class="go" disabled>In use</button>':'<button class="go" data-use>Use</button>';if(S)h+=c?`<button class="upg" data-up ${store.coins<c?'disabled':''}>Upgrade ${coin}${num(c)}</button>`:'<span class="mx">Fully upgraded</span>'}
  else if(!w.open(i))h+=`<button class="go" disabled>In the Android app</button><span class="mx">${coin}${num(i.coins)}${i.usd?' or '+usd(i.usd):''}</span>`;
  else{h+=`<button class="go" data-buy ${store.coins<i.coins?'disabled':''}>${coin}${num(i.coins)}</button>`;if(i.sku)h+=`<button class="upg" data-pay="${i.sku}" ${APP?'':'disabled'}>${price(i)}</button>`;if(store.coins<i.coins)h+=`<span class="mx">${num(i.coins-store.coins)} more coins</span>`}
  return h+'</div>'}
 function paint(){const list=ITEMS[tab],y=$('#shl')?.scrollLeft||0;box.querySelector('.in').innerHTML=`<header><h2>Shop</h2><b class="bal">${coin}${num(store.coins)}</b><button class="alt" data-back>Done</button></header><nav class="sg">${Object.entries(TABS).map(([k,n])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${n}</button>`).join('')}</nav>${list?`<div id="shl">${list.map(i=>`<button data-i="${i.id}" aria-pressed="${i.id===sel}"><canvas width="88" height="88"></canvas><b>${i.n}</b><span>${store.use[tab]===i.id?'In use':w.has(tab,i.id)?'Owned':!w.open(i)?'App':coin+num(i.coins)}</span></button>`).join('')}</div>`:''}<div id="shd">${detail()}</div><p id="shn" role="status">${note}</p>`;
  const L=$('#shl');if(L){L.scrollLeft=y;L.querySelectorAll('[data-i]').forEach(b=>{thumb(b.querySelector('canvas'),tab,w.item(tab,b.dataset.i))});const s=L.querySelector('[aria-pressed=true]');if(s&&(s.offsetLeft<L.scrollLeft||s.offsetLeft+s.offsetWidth>L.scrollLeft+L.clientWidth))L.scrollLeft=s.offsetLeft-30}
  show(tab,sel)}
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;note='';
  if('back'in d){back();return}if(d.tab){tab=d.tab;sel=store.use[tab]||''}else if(d.i)sel=d.i;
  else if('use'in d){w.use(tab,sel);onUse()}else if('buy'in d){if(w.buy(tab,sel)){note='Bought and in use';onUse(true)}}else if('up'in d){if(w.upgrade(tab,sel)){note='Upgraded to level '+w.level(tab,sel);onUse(true)}}
  else if(d.pay){if(busy)return;busy=true;note='Opening Google Play';try{window.FlStore.buy(d.pay)}catch{busy=false;note='Google Play is not available'}setTimeout(()=>busy=false,4000)}
  else if('restore'in d){note='Checking your purchases';window.FlStore?.restore()}paint()});
 // Google Play answers through these
 window.__shop={prices(j){try{prices=JSON.parse(j)}catch{}if(!box.hidden)paint()},paid(sku,token){busy=false;const r=w.paid(sku,token);if(r){note=typeof r==='number'?num(r)+' coins added':r.n+' is yours';if(typeof r==='object'){w.use(r.k,r.id);if(r.k===tab)sel=r.id}onUse(true)}window.FlStore?.done?.(sku,token);if(!box.hidden)paint()},said(t){busy=false;note=t;if(!box.hidden)paint()}};
 window.FlStore?.ready?.();
 return{open(t){tab=t||tab;sel=store.use[tab]||'';note='';paint()},get tab(){return tab},paint}}
