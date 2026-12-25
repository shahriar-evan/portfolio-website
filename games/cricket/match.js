// Match rules: scoring, overs, innings, days and results. Plain data, so a match can be saved.
import*as E from'./engine.js';
// Players are made up. The two digits are batting and bowling out of 9; p = pace, o = off spin, l = leg spin.
const T=(id,n,c,y,list)=>({id,n,c,y,men:list.split(',').map(s=>{const m=s.trim().match(/^(.+) (\d)(\d)?([pol])?$/);return{n:m[1],bat:+m[2]/9,bowl:+(m[3]||0)/9,st:m[4]||''}})});
// The number five can fill in with a few overs of off spin
const part=t=>{t.men[4].bowl=.36;t.men[4].st='o'};
export const TEAMS=[
 T('BAN','Bangladesh','#0b6b4d','#e23d4b','Arko Talukdar 7,Nihal Sarwar 7,Rafsan Dewan 8,Tahsin Mirdha 8,Ovi Kaisar 7,Samin Bhuiyan 7,Zubair Pathan 65o,Ishraq Munshi 46l,Labib Howlader 38p,Fardin Gazi 28p,Sajib Morol 17p'),
 T('IND','India','#1f5fae','#f08a2c','Tejas Bhandarkar 8,Kabir Sehrawat 8,Anirudh Vaidya 9,Devansh Kulshrestha 8,Yuvan Pillai 7,Harit Joglekar 7,Rohan Marwaha 65p,Samar Bisht 47o,Neel Thakkar 38l,Jatin Gahlot 28p,Vihaan Dua 19p'),
 T('PAK','Pakistan','#0d5a35','#cfe08a','Saif Kakar 7,Hamdan Bajwa 8,Zayan Qazi 8,Rayyan Durrani 8,Bilawal Tareen 7,Adeel Mughal 7,Shayan Lodhi 65l,Musa Khattak 47p,Daniyal Swati 38p,Taimoor Niazi 29p,Huzaifa Orakzai 18o'),
 T('AUS','Australia','#e9b62a','#17523d','Lachlan Pryce 8,Cooper Hadley 8,Angus Whitlock 9,Flynn Barraclough 8,Jarrah Quill 7,Toby Renshall 7,Mitch Corrigan 65p,Declan Yates 47p,Brodie Vance 39p,Eamon Slater 29p,Kai Rusden 18o'),
 T('ENG','England','#1c3f7c','#d43c44','Alfie Pemberton 8,Rory Ashdown 8,Miles Thackeray 8,Jonty Wetherby 8,Felix Garrick 8,Harvey Dunmore 7,Theo Lockyer 65p,Callum Birtles 47p,Oscar Winslade 38l,Jude Farrant 28p,Ned Hartwell 18p'),
 T('SL','Sri Lanka','#23439b','#f2c230','Sahan Wijekoon 7,Dilan Abeywardena 8,Ravindu Senadheera 8,Tharusha Peiris 7,Kavindu Ranatunge 7,Isuru Gamlath 7,Nuwan Liyanage 65l,Sadeep Marasinghe 47o,Lahiru Weerakoon 38p,Pasan Dissanayaka 28p,Ruwan Samaratunga 17p'),
 T('NZ','New Zealand','#1d2328','#dfe6ea','Finn Calloway 8,Reuben Stirling 8,Hamish Orchard 8,Nico Tamihana 7,Blair Penrose 7,Jonah Westbrook 7,Caleb Ngata 65p,Ashton Mercer 47p,Zac Hollis 38p,Lewis Drummond 29p,Manaia Ruru 18o'),
 T('SA','South Africa','#14694a','#f3c53b','Ruan Esterhuizen 8,Themba Ndlovu 7,Dirk Oosthuizen 8,Sipho Mokoena 8,Janco Terblanche 8,Lwazi Khumalo 7,Pieter Van Zyl 65p,Bongani Zulu 47p,Kobus Lategan 39p,Andile Maseko 28p,Tshepo Molefe 18o')];
TEAMS.forEach(part);
export const team=id=>TEAMS.find(t=>t.id===id);
export const oversText=b=>Math.floor(b/6)+(b%6?'.'+b%6:'');
const DAY=90;

export const newMatch=o=>({v:1,mode:o.mode,overs:o.overs||0,you:o.you,opp:o.opp,level:o.level??1,wkMax:o.wkMax||10,inn:[],used:0,day:1,done:null,last:[],...o.extra});
export const cur=M=>M.inn.at(-1);
export const batting=M=>cur(M).bat===M.you;
export function startInnings(M,bat){
 const mk=i=>({i,r:0,b:0,f:0,s:0,how:''});
 M.inn.push({bat,bowl:bat===M.you?M.opp:M.you,runs:0,wk:0,balls:0,ext:0,wd:0,nb:0,bats:[mk(0),mk(1)],s:0,n:1,bowls:[],cb:null,pb:null,over:[],ovr:0,ovw:0,fow:[],free:false,end:null});M.last=[];pickBowler(M);return cur(M)}
export const first=(M,id)=>M.inn.filter(i=>i.bat===id).reduce((n,i)=>n+i.runs,0);
/** Runs needed to win, or null when there is no target yet */
export function target(M){const n=M.inn.length,I=cur(M);if(M.mode==='test')return n===4?first(M,I.bowl)-first(M,I.bat)+I.runs+1:null;return n===2?M.inn[0].runs+1:M.goal||null}
export const lead=M=>first(M,cur(M).bat)-first(M,cur(M).bowl);
export const maxOvers=M=>M.mode==='test'?999:Math.max(1,Math.ceil(M.overs/5));
export const bowlerStat=(I,i)=>I.bowls.find(b=>b.i===i);
/** Who may bowl the next over */
export function bowlers(M){const I=cur(M);return team(I.bowl).men.map((p,i)=>({p,i,s:bowlerStat(I,i)})).filter(b=>b.p.bowl>0&&b.i!==I.pb&&(b.s?.balls||0)<maxOvers(M)*6&&fits(M,b.i))}
// The overs left must still be possible to share out after this bowler
function fits(M,j){if(M.mode==='test')return true;const I=cur(M),left=M.overs-Math.floor(I.balls/6)-1,mx=maxOvers(M);let n=0;team(I.bowl).men.forEach((p,i)=>{if(p.bowl>0)n+=Math.min(mx-Math.ceil((bowlerStat(I,i)?.balls||0)/6)-(i===j?1:0),i===j?left>>1:(left+1)>>1)});return n>=left}
export function pickBowler(M,want){
 const I=cur(M),list=bowlers(M);let c=list.find(b=>b.i===want);
 if(!c){const ov=Math.floor(I.balls/6),left=M.overs-ov,wear=wearOf(M);let best=-1e9;for(const b of list){const used=(b.s?.balls||0)/6,q=b.s?b.s.r/Math.max(1,used):6;let s=b.p.bowl*10-used*(M.mode==='test'?.12:.75*20/Math.max(5,M.overs))-(M.mode==='test'?0:Math.max(0,q-8)*.25)+(b.s?.w||0)*.4;const spin=b.p.st!=='p';
   if(M.mode==='test'){s+=spin?wear*3+(ov%80>25?1.5:-4):(ov%80<18?2:0);const sp=M.spell?.[b.i]||0;s-=Math.max(0,sp-5)*2}else{if(spin)s+=ov<M.overs*.3?-3:ov<M.overs*.8?1.4:-2;if(b.p.bowl>.85&&ov>M.overs*.3&&left>M.overs*.25)s-=3}
   s+=Math.sin(ov*7.3+b.i*3.1)*.9;if(s>best){best=s;c=b}}}
 if(!c)c={i:team(I.bowl).men.findIndex(p=>p.bowl>0)};
 I.cb=c.i;if(!bowlerStat(I,c.i))I.bowls.push({i:c.i,balls:0,r:0,w:0,m:0});M.spell??={};for(const k in M.spell)if(+k!==c.i)M.spell[k]=Math.max(0,M.spell[k]-.5);M.spell[c.i]=(M.spell[c.i]||0)+1;return c.i}
/** 0 on a fresh pitch, 1 on the last evening of a Test */
export const wearOf=M=>M.mode==='test'?Math.min(1,M.used/(DAY*5)):M.mode==='odi'?.12:.05;
export function phase(M){const ov=Math.floor(cur(M).balls/6),n=M.overs;
 if(M.mode==='quick')return{n:'One over',max:5};if(M.mode==='test')return{n:'Day '+M.day+(M.used%DAY<30?', morning':M.used%DAY<60?', afternoon':', evening'),max:9};
 if(M.mode==='t20')return ov<Math.max(1,Math.round(n*.3))?{n:'Powerplay',max:2}:{n:ov>=n*.75?'Death overs':'Middle overs',max:5};
 return ov<Math.max(1,Math.round(n*.2))?{n:'Powerplay 1',max:2}:ov<n*.8?{n:'Powerplay 2',max:4}:{n:'Powerplay 3',max:5}}
export const fields=M=>{const m=phase(M).max;return Object.keys(E.FIELDS).filter(f=>E.outside(f)<=m)};
export function aiField(M,r){const f=fields(M),I=cur(M),spin=team(I.bowl).men[I.cb].st!=='p';let w;
 if(M.mode==='test')w=I.balls%480<120||I.wk>6?['Slips and gully','New ball','Slips and gully']:spin?['Close catchers','Balanced','Close catchers']:['Slips and gully','Balanced','Balanced','Off side packed'];
 else w=phase(M).max===2?['New ball','Powerplay ring','Powerplay ring']:phase(M).max===4?['Balanced','Off side packed','Balanced']:['Boundary riders','Boundary riders','Balanced','Off side packed'];
 w=w.filter(x=>f.includes(x));return w[Math.floor(r()*w.length)]||f[0]}
/** How hard the batting side wants to swing, 0 to 1 */
export function urge(M){const I=cur(M),wk=M.wkMax-I.wk,bat=team(I.bat).men[I.bats[I.s].i].bat,t=target(M);
 if(M.mode==='test'){const left=DAY*5-M.used,set=Math.min(1,I.bats[I.s].b/60);let a=.055+.05*set+.03*bat+(I.wk>7?.05:0);if(t){const need=t-I.runs,rr=need/Math.max(1,left);if(rr<4.2&&left>10)a=Math.max(a,Math.min(.5,.02+rr*.05));else a=.03}else if(M.inn.length===3&&lead(M)>200)a+=.14;return a}
 const left=M.overs*6-I.balls,ov=I.balls/6,f=ov/M.overs;let a=M.mode==='t20'||M.mode==='quick'?(f<.3?.5:f<.75?.43:.64):(f<.2?.33:f<.8?.29:.53);
 a+=(M.overs<=10?.1:0)+(M.mode==='odi'&&M.overs<=25?.09:0);
 if(t){const rr=(t-I.runs)/Math.max(1,left)*6,want=.06+rr*.05;a=a*.35+Math.min(.95,want)*.65}
 const pressure=wk/Math.max(1,left/6)*(M.mode==='t20'?1.6:4.2);if(pressure<1&&left>18)a-=.13*(1-pressure);return Math.max(.12,Math.min(.95,a))}
const lvlSkill=(M,side)=>side===M.you?0:[-.6,0,.4][M.level];
export const skillOf=(M,i)=>Math.max(-.3,Math.min(1.3,team(cur(M).bat).men[cur(M).bats[i??cur(M).s].i].bat*1.02-.04+lvlSkill(M,cur(M).bat)));
/** Same ball again and again is easy to pick; a change of pace or length is not */
export function trick(M,b){const l=M.last,p=l.at(-1);let t=0;if(p){const dk=Math.abs(p.k-b.kmh),dl=Math.abs(p.L-b.L);t=Math.min(.016,dk*.00035+dl*.0012);if(l.length>2&&l.slice(-3).every(q=>Math.abs(q.L-b.L)<1&&Math.abs(q.k-b.kmh)<9))t=-.014}l.push({k:b.kmh,L:b.L});if(l.length>4)l.shift();return t}
export function aiBall(M,r){const p=team(cur(M).bowl).men[cur(M).cb];return E.makeBall(r,p.st==='p'?'pace':'spin',Math.min(2,p.bowl*1.6+(cur(M).bowl===M.you?0:M.level*.3)),wearOf(M),p.st==='l'?'leg':'off')}

/** Put one ball in the book. Returns what it caused: 'wicket', 'over', 'innings', 'day', 'match' */
export function apply(M,o){
 const I=cur(M),b=I.bats[I.s],w=bowlerStat(I,I.cb),ev=[];let tok=String(o.runs);const was=[I.s,I.n];
 if(o.nb){I.nb++;I.ext++;I.runs++;w.r++;I.ovr++;tok=o.runs?'N'+o.runs:'Nb'}
 I.runs+=o.runs;
 if(o.wide){I.wd+=o.runs;I.ext+=o.runs;w.r+=o.runs;I.ovr+=o.runs;tok='Wd'}
 else{b.b++;b.r+=o.runs;w.r+=o.runs;I.ovr+=o.runs;if(o.rope)o.runs===6?b.s++:b.f++;if(!o.nb){I.balls++;w.balls++}}
 let out=o.out;if(out&&(o.nb||I.free)&&out!=='Run out')out=null;
 if(o.runs%2&&!o.wide)[I.s,I.n]=[I.n,I.s];
 if(out){I.wk++;tok=o.runs?o.runs+'W':'W';const who=out==='Run out'?was[o.roNon?1:0]:I.s,p=I.bats[who],bn=team(I.bowl).men[w.i].n.split(' ').pop(),cn=o.by!=null?team(I.bowl).men[o.by].n.split(' ').pop():'';
  p.how=out==='Run out'?'run out':out==='Caught'?(o.by===w.i?'c and b '+bn:'c '+cn+' b '+bn):out==='LBW'?'lbw b '+bn:'b '+bn;if(out!=='Run out'){w.w++;I.ovw++}
  I.fow.push({n:I.wk,r:I.runs,b:I.balls,i:p.i});ev.push('wicket');
  if(I.wk<M.wkMax){I.bats.push({i:I.bats.length,r:0,b:0,f:0,s:0,how:''});if(who===I.s)I.s=I.bats.length-1;else I.n=I.bats.length-1}}
 if(!o.wide)I.free=!!o.nb&&M.mode!=='test';I.over.push(tok);
 const t=target(M),won=t&&I.runs>=t;let ended=I.wk>=M.wkMax?'All out':won?'Target reached':'';
 const legal=!o.wide&&!o.nb;
 if(legal&&I.balls%6===0||ended&&I.balls%6===0&&legal){if(I.ovr===0)w.m++;M.lastOver={o:I.over,r:I.ovr,w:I.ovw,by:I.cb};ev.push('over');M.used++;I.pb=I.cb;[I.s,I.n]=[I.n,I.s];
  if(M.mode!=='test'&&I.balls>=M.overs*6)ended||='Overs done';
  if(M.mode==='test'&&M.used%DAY===0){if(M.used>=DAY*5)ended||='Time';else{M.day=M.used/DAY+1;ev.push('day')}}
  if(!ended){I.over=[];I.ovr=I.ovw=0;pickBowler(M)}}
 if(ended)close(M,ended,ev);return ev}
export function close(M,why,ev=[]){const I=cur(M);I.end=why;ev.push('innings');const n=M.inn.length,a=I.bat,b=I.bowl,A=first(M,a),B=first(M,b),nm=id=>team(id).n,pl=(k,s)=>k+' '+s+(k===1?'':'s');
 const res=(w,t)=>{M.done={w,t};ev.push('match')};
 if(M.mode==='quick')return res(I.runs>=M.goal?M.you:M.opp,'');
 if(M.mode!=='test'){if(n===2){if(A>B)res(a,nm(a)+' won by '+pl(M.wkMax-I.wk,'wicket'));else if(A<B)res(b,nm(b)+' won by '+pl(B-A,'run'));else res(null,'Match tied')}return ev}
 if(why==='Time')return res(null,'Match drawn');
 if(n===3&&A<B&&why==='All out')return res(b,nm(b)+' won by an innings and '+pl(B-A,'run'));
 if(n===4){if(A>B)res(a,nm(a)+' won by '+pl(M.wkMax-I.wk,'wicket'));else if(A<B)res(b,nm(b)+' won by '+pl(B-A,'run'));else res(null,'Match tied')}
 return ev}
/** Can the side that batted first ask the other to bat again? */
export const canFollowOn=M=>M.mode==='test'&&M.inn.length===2&&M.inn[0].runs-M.inn[1].runs>=200;
export function nextBat(M,follow){const n=M.inn.length,L=cur(M);if(M.mode!=='test'||n===1)return L.bowl;if(n===2){M.follow=!!follow;return follow?L.bat:L.bowl}return L.bowl}
export function wantsDeclare(M){if(M.mode!=='test')return false;const I=cur(M),n=M.inn.length,left=DAY*5-M.used,l=lead(M);if(n===1)return I.runs>560&&I.balls>720;if(n===2)return l>260&&I.balls>720;if(n===3)return l>280&&left<Math.max(75,l/3.6)||l>470;return false}
/** One ball with the computer playing both sides */
export function simBall(M,r){const I=cur(M);let b=aiBall(M,r);const men=E.FIELDS[aiField(M,r)].map(a=>[...a]);if(b.kind==='spin')men[0]=[...E.SPIN_KEEP];
 const nb=r()<.006,o=E.autoBall(b,men,urge(M),skillOf(M),r,trick(M,b));if(o.out==='Caught')o.by=o.m;if(o.out==='Run out')o.roNon=r()<.5;if(nb&&!o.wide)o.nb=true;return apply(M,o)}
