import * as T from './three.module.min.js';
import * as E from './engine.js';
import{stadium}from'./world.js';
import{rig,cv}from'./rig.js';
import{loadPlayer}from'./player.js';
import{paintKit,paintNames,shadeOf,DESIGNS}from'./kits.js';
import{APP,wallet,shopUI,ballCoins,matchBonus,num}from'./shop.js';
import*as X from'./match.js';
const $=s=>document.querySelector(s),{PI,sin,cos,min,max,abs,hypot,atan2}=Math,clamp=(v,a,b)=>max(a,min(b,v)),L=(a,b,k)=>a+(b-a)*k,ss=k=>(k=clamp(k,0,1),k*k*(3-2*k)),mixA=(a,b,k)=>a.map((v,i)=>L(v,b[i],k));
await Promise.all([600,800,900].map(w=>document.fonts.load(w+' 20px Saira'))).catch(()=>{});
const body=await loadPlayer();
const store=Object.assign({best:0,target:8,kind:'pace',lvl:0,snd:true,you:'BAN',opp:'IND',t20:5,odi:20,seen:{}},JSON.parse(localStorage.getItem('fl-1')||'{}')),save=()=>localStorage.setItem('fl-1',JSON.stringify(store)),purse=wallet(store,save);if(!APP)store.t20=5;

const cvs=$('#c'),ren=new T.WebGLRenderer({canvas:cvs,antialias:true,powerPreference:'high-performance'});ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene,cam=new T.PerspectiveCamera(40,1,.1,700),W=stadium(scene),P=rig(scene,body);
let dpr=min(devicePixelRatio||1,2),baseFov=40;
function size(){ren.setPixelRatio(dpr);ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;baseFov=cam.aspect<.8?60:cam.aspect<1.2?48:38;cam.fov=baseFov;cam.updateProjectionMatrix();W.px(innerHeight*dpr,cam.fov)}addEventListener('resize',size);size();

// Timing ring, landing spot and stumps
const flat=(g,c,o=.9)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-9}));m.rotation.x=-PI/2;m.renderOrder=3;scene.add(m);return m};
const ringIn=flat(new T.RingGeometry(.2,.235,40),'#fff'),ringOut=flat(new T.RingGeometry(.93,1,48),'#ffd166'),spot=flat(new T.RingGeometry(.1,.17,28),'#ff5a4f',.85);
const wm=new T.MeshStandardMaterial({color:'#f3dfae',roughness:.5,emissive:'#3a2c10'}),sets=[E.STUMP,-20.12].map(z=>{const s=[-.095,0,.095].map(x=>{const g=new T.Group,m=new T.Mesh(new T.CylinderGeometry(.019,.021,.72,10),wm);m.position.y=.36;g.add(m);g.position.set(x,0,z);scene.add(g);return g}),b=[-.048,.048].map(x=>{const m=new T.Mesh(new T.CylinderGeometry(.012,.012,.1,6),new T.MeshStandardMaterial({color:'#e23d4b',emissive:'#5a0d14'}));m.rotation.z=PI/2;m.position.set(x,.73,z);scene.add(m);return m});return{s,b,z}});
function stumps(set,t){set.s.forEach((g,i)=>{const k=t>0?min(1,t*(2.6-i*.4)):0;g.rotation.x=k*1.35*(i===1?1:.75);g.rotation.z=k*(i-1)*-.5;g.position.z=set.z+k*(i===1?.9:.3)});set.b.forEach((m,i)=>{const s=max(0,t);m.position.set((i?.048:-.048)+(i?.9:-.7)*s,max(.02,.73+2.6*s-4.9*s*s),set.z+2.4*min(s,1.1));m.rotation.x=s*14})}

// ---------- Kits ----------
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),gapC=(a,b)=>hypot(...rgb(a).map((v,i)=>v-rgb(b)[i])),dark=shadeOf;
const TONES={south:['#8a5a3c','#9b6848','#a8714b','#7a4e34','#b98060'],west:['#d6a486','#c99474','#dfb294','#bb8262'],mixed:['#5a3826','#d6a486','#7a4e34','#c99474','#48291b']},REGION={AUS:'west',ENG:'west',NZ:'west',SA:'mixed'};
const hash=(t,i)=>{let h=2166136261;for(const c of X.team(t).men[i].n)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
let COL={},LOOKC={},GRIP='#e23d4b',NAMES='';
/** How one player looks. The same name always gets the same face, build and number. */
function person(t,i){const key=t+i;if(LOOKC[key])return LOOKC[key];const h=hash(t,i),q=k=>((h>>>k)&255)/255,r=REGION[t]||'south',tone=TONES[r][h%TONES[r].length],used=X.team(t).men.slice(0,i).map((_,j)=>person(t,j).num);let nm=1+h%98;while(used.includes(nm))nm=nm%99+1;const dk=rgb(tone)[0]<110;
 return LOOKC[key]={skin:tone,num:nm,beard:q(5)<.25?.05:q(5)<.55?.32:.62+q(9)*.3,f1:r==='mixed'?(dk?.9:-.2):q(11)*.7-.35,f2:r==='south'?q(14)*.6-.25:q(14)*.5-.35,size:.985+q(17)*.05,wide:q(20)<.45,shoe:q(22)<.6?'#f7f7f4':'#e8edf2'}}
/** Match kits. If both shirts look alike the visitors wear their second colour. Tests are played in white. */
function dress(bat,bowl,you,test){const main={},a=X.team(you),o=X.team(bat===you?bowl:bat);main[a.id]=[a.c,a.y];main[o.id]=gapC(a.c,o.c)<88?gapC(a.c,o.y)<88?['#dfe6ea',o.c]:[o.y,o.c]:[o.c,o.y];COL={test};NAMES='';
 [bat,bowl].forEach((id,row)=>{const[c,y]=main[id],lum=rgb(c)[0]*.3+rgb(c)[1]*.59+rgb(c)[2]*.11,design=id===you?store.use.kit:'classic',royal=design==='royal'&&!test,ink=test?dark(X.team(id).c,.8):royal||lum<150?'#ffffff':'#10212c',b=test?'#f4f1e6':royal?'#14161c':c,t=test?'#f1eee2':royal?'#14161c':dark(c,.84),cap=test?dark(X.team(id).c,.8):royal?'#14161c':dark(c,.7);
  paintKit(P.squad,row,{b,y:test?X.team(id).c:royal?'#d9a83c':y,t,design,team:X.team(id).n.toUpperCase(),ink,inkEdge:royal?'#14161c':dark(c,.55),white:test,cap});
  COL[id]={row,cap,ink,accent:test?dark(X.team(id).c,.9):royal?'#d9a83c':y,collar:test?1:0,helmet:test?dark(X.team(id).c,.6):royal?'#14161c':dark(c,.62)};if(row===0)GRIP=royal?'#d9a83c':y});
 paintKit(P.squad,2,{b:'#e9eef2',y:'#1f2a36',t:'#20262e',white:true,cap:'#1f2a36',ink:'#1f2a36'})}
const kit=(t,i,o)=>{const p=person(t,i),c=COL[t];return{...p,row:c.row,cap:c.cap,ink:c.ink,accent:c.accent,...o}},UMP={row:2,skin:'#7a4e34',beard:.2,cap:'#f8f3e4',wide:1,accent:'#1f2a36',ink:'#1f2a36',shoe:'#1a1d22',size:1};
/** Shirt backs for everybody on the field: eleven fielders, then the two batters */
function backs(list){const k=list.map(q=>q.join()).join('|');if(k===NAMES)return;NAMES=k;paintNames(P.squad,list.map(([t,i])=>[last(X.team(t).men[i].n),person(t,i).num]))}
const batLook=(t,i,cell)=>kit(t,i,{cell,helmet:COL[t].helmet,cap:null,pads:COL.test?'#f8f5ea':'#f3f0e6',glove:'#f6f3ea',near:cell===11});
let WOOD=null;function gear(){const me2=purse.using('bat').skin;P.wood({name:'FLC',c1:'#a83a3a',c2:'#26333f'},me2);P.leather(COL.test?'#a3182a':'#fbfaf4',COL.test?'#f4ead2':'#8f2a2a')}
const trail=()=>B&&!B.bat&&B.b?purse.using('ball').trail:['#ffe9b0','#ffd166'];
dress('BAN','IND','BAN',false);gear();

// ---------- Body poses. A figure faces +z unless it is turned ----------
const crouch=(t,i=0)=>{const b=sin(t*2+i)*.012;return{hip:[0,.7+b,-.13],lean:[0,-.02,.27],yaw:0,fl:[.2,0,.06],fr:[-.2,0,0],hl:[.19,.62+b,.24],hr:[-.19,.62+b,.24],nod:-.25}};
const stand=(t,i=0)=>({hip:[sin(t*.5+i)*.012,.9,0],lean:[0,0,.02],yaw:sin(t*.6+i)*.12,fl:[.12,0,.03],fr:[-.12,0,-.02],hl:[.265,.87,.1],hr:[-.265,.87,.1]});
const run=(ph,a=1)=>{const s=sin(ph),c=cos(ph);return{hip:[0,.845+abs(s)*.035,0],lean:[0,-.02,.13*a],yaw:-s*.25*a,legYaw:s*.12,fl:[.08,max(0,c)*.3*a,.44*s*a+(c>0?-.05:0)],fr:[-.08,max(0,-c)*.3*a,-.44*s*a+(c<0?-.05:0)],hl:[.23,1.02+max(0,-s)*.16,-.32*s*a+.12],hr:[-.23,1.02+max(0,s)*.16,.32*s*a+.12],elbow:[0,-.35,-1]}};
const lerpP=(a,b,k)=>{const o={};for(const n in b)o[n]=Array.isArray(b[n])?mixA(a[n]||b[n],b[n],k):L(a[n]??b[n],b[n],k);return o};
const keys=(ks,t)=>{let i=0;while(i<ks.length-2&&t>ks[i+1][0])i++;const[a,p]=ks[i],[b,q]=ks[i+1];return lerpP(p,q,ss((t-a)/(b-a)))};

// The batter stands side on: chest to the off side, left shoulder to the bowler
const BX=-.5,HP=PI/2,STANCE={hip:[0,.8,.03],lean:[.2,-.03,-.05],yaw:HP,legYaw:HP,fl:[.03,0,-.27],fr:[0,0,.27],h:[.34,.8,-.04],d:[.1,-.96,.24],n:[0,0,-1],head:PI-.25,nod:.15},LIFT={hip:[-.02,.82,.1],lean:[.17,-.01,.02],yaw:HP-.2,legYaw:HP,fl:[.03,.05,-.33],fr:[0,0,.27],h:[.2,1.14,.33],d:[-.12,.62,.78],n:[1,0,0],head:PI-.2,nod:.1};
function swingKeys(s){const[cx,cy,cz]=s.at,c=[cx-BX,cy,cz],a=s.ang,sq=abs(a)>=50,off=a>0,f=[sin(a*PI/180),0,-cos(a*PI/180)],from=(d,k=.6)=>{const l=hypot(...d);d=d.map(v=>v/l);return{d,h:c.map((v,i)=>v-d[i]*k),n:f}},px=clamp(c[0]-.55,-.28,.45);
 if(s.block)return[[0,LIFT],[1,{...STANCE,...from([-.02,-1,.2],.58),hip:[.05+px*.6,.76,-.27],lean:[.22,-.05,-.2],fl:[.12+px,0,-.72],fr:[0,.02,.3],yaw:HP+.1,head:PI,nod:.35}],[4,{...STANCE,...from([-.02,-1,.2],.58),hip:[.05+px*.6,.76,-.27],lean:[.22,-.05,-.2],fl:[.12+px,0,-.72],fr:[0,.02,.3],yaw:HP+.1,head:PI,nod:.35}]];
 let C,A,B;
 if(sq&&off&&cy>.4){C={...from([.94,-.16,-.22]),hip:[-.05+px*.5,.8,.12],lean:[.26,-.03,-.02],fl:[.05,.02,-.3],fr:[.3+px*.5,0,.3],yaw:HP-.15};A={h:[.42,1.16,-.4],d:[.5,.12,-.85],n:[.2,.9,0],yaw:HP+.35};B={h:[.02,1.42,-.42],d:[-.62,.62,-.3],n:[0,.5,1],yaw:HP+.7}}
 else if(sq&&!off&&cy>.4){C={...from([.86,-.1,-.45]),hip:[-.08+px*.5,.8,.1],lean:[.2,-.02,-.05],fl:[-.02,0,-.42],fr:[.12,0,.3],yaw:HP+.45};A={h:[.12,1.18,-.5],d:[-.55,.05,-.82],n:[-.6,.3,.7],yaw:HP+1.05,legYaw:HP+.5};B={h:[-.2,1.4,-.12],d:[-.55,.55,.62],n:[-.6,.4,-.4],yaw:HP+1.5,legYaw:HP+.8}}
 else{C={...from([-.06,-.96,.16]),hip:[.06+px*.65,.77,-.3],lean:[.2,-.04,-.24],fl:[.1+px,0,-.86],fr:[0,.03,.27],yaw:HP+.15};A={h:[.32+px*.5+f[0]*.15,1.16,-.92],d:[f[0]*.5,.05,-.9],n:[f[0]*.3,.95,0],hip:[.08+px*.6,.8,-.36],lean:[.12,0,-.16],fr:[.02,.08,.22],yaw:HP+.6,legYaw:HP+.25};B={h:[-.02+px*.4,1.52,-.5],d:[-.5,.5,.7],n:[0,.6,-.6],hip:[.06+px*.6,.83,-.36],lean:[.05,.01,-.08],fr:[.02,.12,.12],yaw:HP+1.05,legYaw:HP+.45}}
 C={...STANCE,...C,head:PI,nod:.3};A={...C,...A,nod:.05};B={...A,...B,nod:-.1};return[[0,LIFT],[1,C],[1.9,A],[3.1,B],[9,B]]}
const VV=(a)=>new T.Vector3(...a);
function batter(x,z,turn,p,kitB,mine){const d=VV(p.d).normalize(),h=VV(p.h);const hl=h.clone(),hr=h.clone().addScaledVector(d,.12);P.man(x,z,turn,{...p,hl:hl.toArray(),hr:hr.toArray(),grip:d.toArray(),elbow:p.elbow||[.1,-.5,-.5]},kitB);P.bat(x,z,turn,h,d,VV(p.n),mine,GRIP)}
const carry=(ph,a)=>{const r=run(ph,a),h=[.12,.92+.05*sin(ph*2),.34];return{...r,h,d:[.35,-.35,.86],n:[0,1,0],elbow:[0,-.8,-.4]}};

// ---------- Sound, all made in the browser ----------
let ac,crowdG,master;function audio(){if(ac)return ac.resume();try{ac=new AudioContext}catch{return}master=ac.createGain();master.gain.value=store.snd?.9:0;master.connect(ac.destination);const n=ac.sampleRate*3,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){p=p*.97+(Math.random()*2-1)*.03;d[i]=(p*6+(Math.random()*2-1)*.12)*.6}const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=850;f.Q.value=.45;crowdG=ac.createGain();crowdG.gain.value=.07;s.connect(f).connect(crowdG).connect(master);s.start()}
function hitS(f,d,g,noise=.5,type='triangle'){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.45,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(master);o.start(t);o.stop(t+d);if(noise){const n=ac.createBuffer(1,ac.sampleRate*.06,ac.sampleRate),q=n.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*(1-i/q.length)**3;const s=ac.createBufferSource(),ag=ac.createGain();ag.gain.value=g*noise;s.buffer=n;s.connect(ag).connect(master);s.start(t)}}
const cheer=(g,t=2.4)=>{if(!ac)return;const n=ac.currentTime;crowdG.gain.cancelScheduledValues(n);crowdG.gain.setTargetAtTime(g,n,.12);crowdG.gain.setTargetAtTime(.07,n+t,.9)};
const SND={bat:q=>hitS(q>.8?900:620,.11,.75,1.1),edge:()=>hitS(1700,.05,.4,.6),bounce:()=>hitS(150,.09,.32,.25,'sine'),stump:()=>{hitS(1300,.1,.7,1);setTimeout(()=>hitS(900,.12,.5,.8),70)},glove:()=>hitS(210,.08,.45,.6,'sine')};

// ---------- Match ----------
const R=E.rng((Date.now()^Math.random()*1e9)|0);let M=null,B=null,mode='menu',paused=false,tau=0,hold=0,clock=0,joy=0,loft=false,replay=null,fieldName='Balanced',type='',aim={x:.12,L:6};
const last=n=>n.split(' ').pop(),me=()=>X.batting(M),bowlerNow=()=>X.team(X.cur(M).bowl).men[X.cur(M).cb],style=()=>({p:'pace',o:'off',l:'leg'})[bowlerNow().st]||'pace',keep=()=>{if(M.mode==='quick')return;try{localStorage.setItem('fl-m',JSON.stringify(M))}catch{}},saved=()=>{try{const m=JSON.parse(localStorage.getItem('fl-m'));return m?.v===1&&!m.done&&(APP||m.mode==='t20'&&m.overs<=5)?m:null}catch{return null}};
const LOOKS={quick:'night',t20:'night',odi:'dusk',test:'day'},sheets=v=>{$('#shop').hidden=v!=='shop';$('#menu').hidden=v!=='menu';$('#card').hidden=v!=='card';$('#hud').hidden=v!=='play'};
function scene2(){const I=X.cur(M),t=M.mode==='test';dress(I.bat,I.bowl,M.you,t);gear();W.set(purse.using('ground').id);P.sun(t);W.look(t&&M.used%90>74?'dusk':LOOKS[M.mode]);W.wear(t?X.wearOf(M):0);const a=X.team(M.you),b=X.team(M.opp);W.paint([a.c,a.y],[b.c,b.y])}
function quick(){M=X.newMatch({mode:'quick',overs:1,wkMax:3,you:store.you,opp:store.opp,level:store.lvl,extra:{goal:store.target}});X.startInnings(M,M.you);const men=X.team(M.opp).men,want=men.findIndex((p,i)=>i>5&&p.bowl&&(p.st==='p')===(store.kind==='pace'));X.cur(M).bowls=[];X.pickBowler(M,want);begin()}
function begin(){audio();loft=false;setLoft();paused=false;joy=0;scene2();sheets('play');mode='play';setField(true);next()}
function setField(first){const ok=X.fields(M);if(me()){if(M.mode==='quick')fieldName=first?'Balanced':ok[Math.floor(R()*ok.length)];else fieldName=X.aiField(M,R)}else if(!ok.includes(fieldName)||first&&!ok.includes(M.field))fieldName=X.aiField(M,R);else if(M.field&&ok.includes(M.field))fieldName=M.field}
const menNow=()=>{const m=E.FIELDS[fieldName].map(a=>[...a]);if(style()!=='pace')m[0]=[...E.SPIN_KEEP];return m};
function next(){const bat=me(),I=X.cur(M);if(bat&&I.balls%6&&R()<.25)setField();if(!X.fields(M).includes(fieldName))setField(true);const st=style();let b;
 if(bat){b=X.aiBall(M,R);if(M.mode==='quick')b=E.makeBall(R,st==='pace'?'pace':'spin',store.lvl,0,st)}else{const ty=E.TYPES[st];if(!ty.some(t=>t[0]===type))type=ty[0][0];b=E.aimBall(R,st,type,aim.L,aim.x,0)}
 b.tc=E.timeAt(b,E.HITZ);B={b,bat,men:menNow(),swing:null,out:null,path:null,done:false,sound:{},free:I.free,nb:bat&&M.mode!=='quick'&&R()<.007,wait:!bat,strikers:[I.bats[I.s].i,I.bats[I.n].i],cb:I.cb,tb:I.bat,tw:I.bowl};dressMen();tau=bat?st==='pace'?-2.9:-1.9:RUNUP[st==='pace'?'pace':'spin'];hold=bat?.7:0;msg();hint();radar();hud();controls()}
/** Puts the right player in every place on the field */
function dressMen(){const tw=B.tw,tb=B.tb,who=B.men.map((_,i)=>i===1?B.cb:fielderMan(i));B.look=who.map((m,i)=>kit(tw,m,{cell:i,...(i===0?{glove:COL[tw].accent,big:1.9,pads:'#ece9dd'}:i===1?{cap:null}:{wide:COL.test&&person(tw,m).wide})}));B.bl=[batLook(tb,B.strikers[0],11),batLook(tb,B.strikers[1],12)];backs([...who.map(m=>[tw,m]),[tb,B.strikers[0]],[tb,B.strikers[1]]])}
function hint(){const c=matchMedia('(pointer:coarse)').matches,k=B.bat?'bat':'bowl';let t='';if(B.free)t='Free hit';else if((store.seen[k]||0)<3)t=B.bat?(c?'Swipe towards a gap when the gold ring closes':'Aim with the arrow keys and press Space when the gold ring closes'):(c?'Drag the red marker to where the ball should land, then tap Bowl':'Drag the red marker or use the arrow keys, then press Space to bowl');if(!B.free&&t){store.seen[k]=(store.seen[k]||0)+1;save()}$('#bl').textContent=t}
function controls(){const b=B.bat;$('#df').hidden=$('#lf').hidden=!b;$('#bw').hidden=b;$('#bl').className=b?'':'up';$('#fd').hidden=b;$('#run').hidden=true;if(!b){$('#ty').innerHTML=E.TYPES[style()].map((t,i)=>`<button data-t="${t[0]}" aria-pressed="${t[0]===type}">${t[0]}</button>`).join('');$('#bo').textContent='Bowl';$('#bo').disabled=false;$('#mt').className='';$('#ty').hidden=false}}
const leadT=()=>E.LEAD*B.b.slow;
/** The bat comes down: shot, timing error in real seconds, and when the swing starts */
function commit(shot,err,tin){const lv=B.bat?M.level:1,s=E.strike(B.b,shot,err,R,lv,B.bat?purse.stats('bat'):undefined),tc=max(B.b.tc,tin+.02);B.swing={...shot,...s,err,tin,tc:s.hit?tc:tin+leadT(),at:s.hit?s.from:(()=>{const p=E.ballAt(B.b,B.b.tc);return[p[0],p[1]+.16,p[2]]})(),shown:shot.ang};
 if(s.hit){B.path=E.flight(s.from,s.v);B.out=E.field(B.path,B.men,R,lv);B.tc=tc;const o=B.out;if(!B.bat&&!o.out&&!o.rope&&o.runs<3&&R()<.004+.02*X.urge(M)){B.out=E.extraRun(o,R)}}else{B.out=E.past(B.b,true,R);B.tc=B.b.tc}finish()}
function swing(shot){if(mode!=='play'||paused||replay||!B||!B.bat||B.swing||B.over||tau<B.b.tc*.3)return;const err=(tau+leadT()-B.b.tc)/B.b.slow;if(err>.3)return;commit(shot,err,tau);return err}
function finish(){const o=B.out;o.nb=B.nb&&!o.wide;o.by=o.out==='Caught'?o.m===1?B.cb:fielderMan(o.m):undefined;B.isOut=!!o.out&&!((o.nb||B.free)&&o.out!=='Run out');if(o.out==='Run out')o.roNon=(o.throwTo<-5)!==(o.tried%2===1);if(B.path){if(o.rope&&o.runs===6){const n=B.path.findIndex((q,i)=>i>B.path.rope&&q[1]<W.seats(hypot(q[0],q[2]-E.CZ))+.55);if(n>0)B.path.length=n+1}B.over=B.tc+o.end}else{const z=o.out?E.STUMP:B.men[0][1]-.4;B.tEnd=E.timeAt(B.b,z);B.over=B.tEnd+(o.out?1.5:.7)}}
// Field places 0 and 2 to 10 go to the men who are not bowling
const fielderMan=m=>{const a=[5,...[0,1,2,3,4,6,7,8,9,10]].filter(i=>i!==B.cb);return a[m===0?0:m-1]};
const whenDone=()=>{const o=B.out;return B.path?B.tc+(o.rope?o.t:o.out==='Caught'?o.t:o.out?o.home:max(o.t+.25,o.runs?(o.start||.35)+E.RUN*o.runs:0)):B.tEnd};
function riskRun(){if(!canRun())return;const o=B.out,h=tau-B.tc;B.out=E.extraRun({...o,out:undefined},R,o.runs?.35:max(.35,h));B.asked=true;finish();$('#run').hidden=true}
const canRun=()=>mode==='play'&&B?.bat&&B.path&&!B.done&&!B.asked&&!B.out.out&&!B.out.rope&&B.out.runs<3&&!replay&&!paused&&tau>B.tc+.15&&tau<min(whenDone(),B.tc+B.out.home-.3);
function result(){B.done=true;const I=X.cur(M),p=I.bats[I.s],r0=p.r;B.striker=p;B.ev=X.apply(M,B.out);B.mile=[50,100,150,200].find(n=>r0<n&&p.r>=n);M.hand=(M.hand||0)+(B.out.wide||B.out.nb?0:1);const c=ballCoins(B.out,B.bat,B.isOut,B.bat&&p,r0);if(c){M.won=(M.won||0)+c;purse.add(c)}B.coins=c;keep();hud();$('#run').hidden=true}
function announce(){const o=B.out,s=B.swing,I=X.cur(M),name=s&&s.hit?s.name:'';B.said=true;let h,p,c='';const who=q=>{const m=X.team(I.bat).men[q.i];return m.n+' '+q.r+' ('+q.b+')'};
 if(B.isOut){const f=I.bats.find(b=>b.i===I.fow.at(-1).i);h=o.out;p=(M.mode==='quick'?(o.out==='Caught'?name+(s.edge?', taken behind':', straight to the fielder'):o.out==='Run out'?'One run too many':s?'Missed it. '+(s.err<0?'Too early':'Too late'):'You left that one'):who(f)+', '+f.how);c=B.bat?'w':'s';cheer(.42,2.2);joy=B.bat?.4:1}
 else if(o.out){h=o.nb?'No ball':'Free hit';p='Not out: '+o.out.toLowerCase()+' does not count';cheer(.3,1.5)}
 else if(o.rope){h=o.runs===6?'Six':'Four';p=name;c=B.bat?'s':'w';joy=1;cheer(o.runs===6?.62:.42,3)}
 else if(o.wide){h='Wide';p='One extra run'}else if(s&&!s.hit){h=B.bat?'Missed':'Beaten';p=B.bat?(s.err<0?'Swing a little later':'Swing a little sooner'):'Past the outside of the bat'}else if(!s){h='Left alone';p=''}
 else{h=o.runs?o.runs+(o.runs>1?' runs':' run'):'No run';p=(o.dropped?'Dropped! ':o.missed?'The throw missed! ':'')+name}
 if(o.nb&&!o.out)p='No ball. '+p;if(B.mile)p=(B.mile===50?'Fifty':B.mile===100?'Hundred':B.mile)+' for '+X.team(I.bat).men[B.striker.i].n;
 msg(h,p,c,B.bat&&s&&!s.block?s.err:null)}
function msg(h,p,c='',err=null){const m=$('#msg');m.className=h?'on '+c:'';if(h){m.children[0].textContent=h;m.children[1].textContent=p||''}const t=$('#tm');t.className=err===null?'':'on';if(err!==null)t.querySelector('i').style.left=clamp(50+err/([1.4,1,.75][M.level])*200,1,99)+'%'}
function after(){const o=B.out,w=B.isOut&&o.out!=='Caught';if((o.runs===6&&o.rope||B.isOut)&&!B.replayed&&!reduced){B.replayed=true;const t=o.out==='Run out'?B.tc+o.home:B.tEnd;replay=w?{t:o.out==='Run out'?t-1.1:-.2,end:t+.8}:{t:-.3,end:B.tc+(o.rope?(B.path.length-1)*E.DT+.5:o.t+.7),six:o.rope};B.snap=false;$('#rp').style.display='block';$('#hud').classList.add('rep');msg();return}
 const ev=B.ev;if(ev.includes('match'))return over();if(ev.includes('innings'))return breakCard();if(ev.includes('over'))return overCard(ev.includes('day'));next()}
function endReplay(){replay=null;if(B)B.snap=false;$('#rp').style.display='none';$('#hud').classList.remove('rep');$('#vg').style.opacity=0}
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- Cards between overs ----------
const pl=(n,w)=>n+' '+w+(n===1?'':'s'),sc=I=>I.runs+(I.wk>=M.wkMax?' all out':'/'+I.wk)+(I.end==='Declared'?' declared':''),TN=id=>X.team(id).n;
function card(t,html,btns){mode='card';msg();sheets('card');$('#card h2').textContent=t;$('#cb').innerHTML=html;const f=$('#cf');f.innerHTML='';btns.forEach(([n,fn,k],i)=>{const b=document.createElement('button');b.textContent=n;b.className=i===0&&k!==0?'go':'alt';b.onclick=fn;f.append(b)});$('#card').scrollTop=0;f.firstChild?.focus({preventScroll:true})}
const chips=a=>`<div class="ovs">${a.map(l=>`<i class="${/W$/.test(l)?'w':/6$/.test(l)?'s':/4$/.test(l)?'b':''}">${l}</i>`).join('')}</div>`;
function state(){const I=X.cur(M),t=X.target(M);if(t){const n=t-I.runs;if(n<=0)return'Target reached';return'Need '+n+(M.mode==='test'?', '+(450-M.used)+' overs left in the match':' off '+pl(M.overs*6-I.balls,'ball'))}
 if(M.mode==='test'){const l=X.lead(M);return M.inn.length===1?'Run rate '+(I.runs/max(1,I.balls)*6).toFixed(2):l>0?'Lead by '+l:l<0?'Trail by '+-l:'Scores level'}
 return'Run rate '+(I.runs/max(1,I.balls)*6).toFixed(2)}
const mid=()=>{const I=X.cur(M);return`<p class="big">${TN(I.bat)} ${sc(I)} <span>${X.oversText(I.balls)} overs</span></p><p>${state()}</p>`+`<table>${[I.s,I.n].filter(k=>I.bats[k]&&!I.bats[k].how).map(k=>{const b=I.bats[k];return`<tr><td>${X.team(I.bat).men[b.i].n}${k===I.s?' *':''}</td><td>${b.r}</td><td>${b.b} balls</td></tr>`}).join('')}</table>`};
function skipButtons(){const n=M.mode==='test'?30:M.mode==='odi'?10:5,a=[['Skip over',()=>skip(1)]];if(M.mode==='test'||M.overs>5)a.push([M.mode==='test'?'Skip session':'Skip '+n+' overs',()=>skip(n)]);a.push(['Skip innings',()=>skip(999)]);return a}
function overCard(day){const I=X.cur(M);if(!me()&&X.wantsDeclare(M)){X.close(M,'Declared');keep();return M.done?over():breakCard()}
 const L=M.lastOver,b=X.team(I.bowl).men[L.by],s=X.bowlerStat(I,L.by),mine=!me();let h=mid()+chips(L.o)+`<p>${b.n} ${X.oversText(s.balls)}-${s.m}-${s.r}-${s.w}</p>`;
 if(mine)h+=`<fieldset><legend>Who bowls next?</legend><div class="list">${X.bowlers(M).map(q=>`<button data-b="${q.i}" aria-pressed="${q.i===I.cb}"><b>${q.p.n}</b><span>${{p:'Pace',o:'Off spin',l:'Leg spin'}[q.p.st]}, ${q.s?X.oversText(q.s.balls)+' ov '+q.s.w+'/'+q.s.r:'not used'}</span></button>`).join('')}</div></fieldset>`;
 const bt=[['Next over',()=>{sheets('play');mode='play';scene2();setField(true);next()}],...skipButtons()];if(M.mode==='test'&&me()&&M.inn.length<4)bt.push(['Declare',()=>{X.close(M,'Declared');keep();M.done?over():breakCard()}]);bt.push(['Scorecard',()=>board(()=>overCard(day))],['Save and leave',menu]);
 card(day?'Stumps, day '+(M.day-1):'End of over '+I.balls/6,(day?'<p>Play resumes on day '+M.day+'. The pitch keeps wearing and spin will grip more.</p>':'')+h,bt);
 $('#cb').querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>{M.spell[I.cb]=max(0,(M.spell[I.cb]||1)-1);const o=X.bowlerStat(I,I.cb);if(o&&!o.balls&&!o.r)I.bowls.splice(I.bowls.indexOf(o),1);X.pickBowler(M,+e.dataset.b);keep();$('#cb').querySelectorAll('[data-b]').forEach(q=>q.setAttribute('aria-pressed',q===e))})}
function skip(n){const I=X.cur(M),to=Math.floor(I.balls/6)+n;let g=0,day=false;while(!I.end&&I.balls<to*6&&g++<9e3){if(I.bat!==M.you&&I.balls%6===0&&X.wantsDeclare(M)){X.close(M,'Declared');break}if(I.bat===M.you&&n>99&&I.balls%6===0&&X.wantsDeclare(M)){X.close(M,'Declared');break}day=X.simBall(M,R).includes('day')}keep();paused=false;endReplay();W.wear(X.wearOf(M));M.done?over():I.end?breakCard():overCard(day)}
function breakCard(){const I=X.cur(M),n=M.inn.length,go=f=>{X.startInnings(M,X.nextBat(M,f));keep();begin()};let h=`<p class="big">${TN(I.bat)} ${sc(I)} <span>${X.oversText(I.balls)} overs</span></p>`,b;
 const fo=X.canFollowOn(M),youLed=M.inn[0].bat===M.you;
 if(M.mode!=='test'){h+=`<p>${TN(I.bowl)} need ${I.runs+1} to win from ${pl(M.overs,'over')}.</p>`;b=[[I.bowl===M.you?'Start the chase':'Defend it',()=>go(false)]]}
 else{const l=X.lead(M),nb=X.nextBat(M,false);if(n===3){const t=l+1;h+=`<p>${TN(nb)} need ${max(1,X.first(M,I.bat)-X.first(M,I.bowl)+1)} to win. ${pl(450-M.used,'over')} left.</p>`}else if(n===2)h+=`<p>${TN(l>=0?I.bat:I.bowl)} lead by ${abs(l)} on first innings.</p>`;
  if(fo&&youLed)b=[['Bat again',()=>go(false)],['Make them follow on',()=>go(true)]];else{const f=fo&&!youLed&&R()<.6;if(f)h+=`<p>${TN(M.opp)} ask you to follow on.</p>`;b=[[X.nextBat({...M},f)===M.you?'Go in to bat':'Take the field',()=>go(f)]]}}
 card(M.mode==='test'?'End of innings '+n:'Innings break',h,[...b,['Scorecard',()=>board(breakCard)],['Save and leave',menu]])}
/** Best all round match, from the winning side when there is one */
function best(){const m={};for(const I of M.inn){for(const b of I.bats){const k=I.bat+b.i;(m[k]??={t:I.bat,i:b.i,p:0,r:0,w:0,bt:0}).p+=b.r+(b.r>=50?12:0);m[k].r+=b.r;m[k].bt=1}for(const w of I.bowls){const k=I.bowl+w.i;(m[k]??={t:I.bowl,i:w.i,p:0,r:0,w:0}).p+=w.w*(M.mode==='test'?20:24);m[k].w+=w.w}}return Object.values(m).filter(p=>!M.done.w||p.t===M.done.w).sort((a,b)=>b.p-a.p)[0]}
function over(){const I=X.cur(M),win=M.done.w===M.you;let cn='';if(!M.paid){M.paid=true;M.bonus=matchBonus(M,win,!M.done.w);purse.add(M.bonus)}cn=`<p class="earn"><i class="cn"></i><b>${num((M.won||0)+M.bonus)}</b> coins earned, ${num(M.bonus)} of them for the ${win?'win':M.done.w?'match':'draw'}</p>`;joy=win?1:0;if(win)cheer(.6,4);
 if(M.mode==='quick'){const need=M.goal-I.runs,left=6-I.balls;if(win){store.best=max(store.best,M.goal);store.target=M.goal+2}else store.target=max(6,M.goal-1);save();
  card(win?'You chased '+M.goal:need===1?'One short':need+' short',`<p>${win?(left?pl(left,'ball')+' left. ':'Off the last ball. ')+'Next target is '+store.target+'.':'You made '+I.runs+' for '+I.wk+'. '+(I.wk>=3?'All three wickets are gone. ':'')+'Try a target of '+store.target+'.'}</p>`+cn,[[win?'Next chase':'Try again',quick],['Shop',()=>openShop()],['Menu',menu]])}
 else{localStorage.removeItem('fl-m');store.rec??={w:0,l:0,d:0};store.rec[win?'w':M.done.w?'l':'d']++;save();const p=best();
  card(M.done.t,M.inn.map(I=>`<p class="big">${TN(I.bat)} ${sc(I)} <span>${X.oversText(I.balls)} overs</span></p>`).join('')+(p?`<p>Player of the match: <b>${X.team(p.t).men[p.i].n}</b>, ${[p.r?pl(p.r,'run'):'',p.w?pl(p.w,'wicket'):''].filter(Boolean).join(' and ')}</p>`:'')+cn,[['Play again',()=>toss()],['Shop',()=>openShop()],['Scorecard',()=>board(over2)],['Menu',menu]])}
 mode='end';W.screen(win?'WON':M.done.w?'LOST':'DRAW',sc(I),'',win?'#34c77b':'#e23d4b')}
const over2=()=>{const r={...store.rec};over();store.rec=r;save()};
function board(back,k=M.inn.length-1){const I=M.inn[k],a=X.team(I.bat).men,b=X.team(I.bowl).men,yet=a.filter((_,i)=>i>=I.bats.length).map(p=>p.n);
 card('Scorecard',(M.inn.length>1?`<div class="sg tabs">${M.inn.map((q,i)=>`<button data-k="${i}" aria-pressed="${i===k}">${q.bat}${M.mode==='test'?' '+(M.inn.slice(0,i+1).filter(z=>z.bat===q.bat).length):''}</button>`).join('')}</div>`:'')+`<p class="big">${TN(I.bat)} ${sc(I)} <span>${X.oversText(I.balls)} overs</span></p><table class="sb"><tr><th>Batting</th><th>R</th><th>B</th><th>4s</th><th>6s</th></tr>${I.bats.map(p=>`<tr><td>${a[p.i].n}<small>${p.how||'not out'}</small></td><td><b>${p.r}</b></td><td>${p.b}</td><td>${p.f}</td><td>${p.s}</td></tr>`).join('')}<tr><td>Extras</td><td><b>${I.ext}</b></td><td colspan="3">${I.wd} wide, ${I.nb} no ball</td></tr></table>${yet.length&&M.mode!=='quick'?`<p class="s">Yet to bat: ${yet.join(', ')}</p>`:''}<table class="sb"><tr><th>Bowling</th><th>O</th><th>M</th><th>R</th><th>W</th></tr>${I.bowls.filter(w=>w.balls||w.r).map(w=>`<tr><td>${b[w.i].n}</td><td>${X.oversText(w.balls)}</td><td>${w.m}</td><td>${w.r}</td><td><b>${w.w}</b></td></tr>`).join('')}</table>${I.fow.length?`<p class="s">Wickets: ${I.fow.map(f=>f.r+'-'+f.n+' ('+last(a[f.i].n)+', '+X.oversText(f.b)+')').join(', ')}</p>`:''}`,[['Back',back]]);
 $('#cb').querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>board(back,+e.dataset.k))}

// ---------- Before a match ----------
let set={mode:'t20'};
const MODES={t20:{n:'T20',d:'Fast and loud, under lights',o:[5,10,20]},odi:{n:'ODI',d:'Three powerplays, day into night',o:[10,20,50]},test:{n:'Test',d:'Two innings each over five days',o:null}};
function setup(m){if(!APP&&m!=='t20')return trial(m);set.mode=m;const q=MODES[m],row=(l,k,v)=>`<fieldset><legend>${l}: <b>${TN(v)}</b></legend><div class="tm8" id="${k}">${X.TEAMS.map(t=>`<button data-v="${t.id}" aria-pressed="${t.id===v}" style="--c:${t.c};--y:${t.y}">${t.id}</button>`).join('')}</div></fieldset>`;
 card(q.n,`<p>${m==='test'?'You can declare, enforce the follow on and use Skip session to move the match along. It saves after every ball.':m==='odi'?'Two fielders outside the ring at first, then four, then five.':'Only two fielders outside the ring in the powerplay.'}</p>`+row('Your team','yo',store.you)+row('Against','op',store.opp)+(q.o?`<fieldset><legend>Overs each side</legend><div class="sg" id="ov8">${q.o.map(o=>`<button data-v="${o}" aria-pressed="${o===store[m]}" ${!APP&&o>5?'disabled':''}>${o}${!APP&&o>5?' <small>App</small>':''}</button>`).join('')}</div></fieldset>`:'')+`<fieldset><legend>Difficulty</legend><div class="sg" id="lv8">${['Easy','Normal','Hard'].map((l,i)=>`<button data-v="${i}" aria-pressed="${i===store.lvl}">${l}</button>`).join('')}</div></fieldset>`,[['Go to the toss',toss],['Back',menu]]);
 const pick=(id,f)=>$('#cb').querySelectorAll('#'+id+' button').forEach(b=>b.onclick=()=>{f(b.dataset.v);save();const y=$('#card').scrollTop;setup(m);$('#card').scrollTop=y});
 pick('yo',v=>{if(v===store.opp)store.opp=store.you;store.you=v});pick('op',v=>{if(v===store.you)store.you=store.opp;store.opp=v});pick('ov8',v=>store[m]=+v);pick('lv8',v=>store.lvl=+v)}
function trial(m){card(MODES[m].n,'<p>'+MODES[m].n+' is part of the Android app. This website is a free trial with One over and five over T20, all eight teams, and the first items in the shop.</p><p>The app is on its way to Google Play.</p>',[['Play T20',()=>setup('t20')],['Back',menu]])}
function toss(){card('Toss',`<div id="coin" aria-hidden="true"><i>Bat</i></div><p id="tr">Call it: heads or tails?</p>`,[['Heads',()=>flip('Heads')],['Tails',()=>flip('Tails')]]);$('#cf').children[1].className='go'}
function flip(c){audio();const r=R()<.5?'Heads':'Tails',won=r===c;$('#coin').className='go2';$('#coin i').textContent=r[0];$('#cf').innerHTML='';hitS(1900,.3,.3,.2,'sine');setTimeout(()=>{if(mode!=='card'||!$('#tr'))return;const start=bat=>{const m=set.mode;M=X.newMatch({mode:m,overs:m==='test'?0:store[m],you:store.you,opp:store.opp,level:store.lvl});M.toss={won,bat};X.startInnings(M,bat?M.you:M.opp);keep();begin()};
  if(won){card('You won the toss',`<p>${r}. What will you do?${set.mode==='test'?' The pitch is best for batting early on.':''}</p>`,[['Bat first',()=>start(true)],['Bowl first',()=>start(false)]]);$('#cf').children[1].className='go'}
  else{const bat=R()<(set.mode==='test'?.25:.55);card('You lost the toss',`<p>${r}. ${TN(store.opp)} choose to ${bat?'bowl':'bat'} first.</p>`,[[bat?'Go in to bat':'Take the field',()=>start(bat)]])}},reduced?300:1300)}
function hud(){const I=X.cur(M),q=M.mode==='quick',t=X.target(M),n=t?max(0,t-I.runs):0,b=M.overs*6-I.balls;
 if(q){$('#need').textContent=n;$('#off').textContent='off '+pl(b,'ball');$('#sc').textContent=I.runs+'/'+I.wk;$('#tg').textContent='Target '+t}
 else{$('#need').textContent=I.runs+'/'+I.wk;$('#off').textContent=I.bat+' '+X.oversText(I.balls)+(M.mode==='test'?'':' of '+M.overs);
  if(t){$('#sc').textContent=n;$('#tg').textContent=M.mode==='test'?'to win':'off '+b}else if(M.mode==='test'&&M.inn.length>1){const l=X.lead(M);$('#sc').textContent=abs(l);$('#tg').textContent=l<0?'behind':'ahead'}else{$('#sc').textContent=(I.runs/max(1,I.balls)*6).toFixed(1);$('#tg').textContent='run rate'}}
 $('#ov').innerHTML=(I.over.length?I.over:I.end||!B?.done?[]:M.lastOver?.o||[]).map(l=>`<i class="${/W$/.test(l)?'w':/6$/.test(l)?'s':/4$/.test(l)?'b':''}">${l}</i>`).join('');
 const bm=X.team(I.bat).men,w=X.bowlerStat(I,I.cb);$('#pn').hidden=q;if(!q){$('#pn').innerHTML=[I.s,I.n].filter(k=>I.bats[k]).map(k=>`<span${k===I.s?' class="on"':''}>${last(bm[I.bats[k].i].n)} <b>${I.bats[k].r}</b> (${I.bats[k].b})</span>`).join('')+`<span>${last(bowlerNow().n)} <b>${w?w.w+'/'+w.r:'0/0'}</b></span>`;$('#ph').textContent=X.phase(M).n}else $('#ph').textContent='';
 W.screen(I.runs+' / '+I.wk,t?(n?'Need '+n+(M.mode==='test'?'':' off '+b):'Target reached'):q?'':TN(I.bat),q?'Target '+t:X.oversText(I.balls)+' overs')}
function radar(line){const c=$('#rd').getContext('2d'),k=100/E.ROPE,X=x=>112+x*k,Y=z=>112+(z-E.CZ)*k;c.clearRect(0,0,224,224);c.fillStyle='#2f7d35';c.beginPath();c.arc(112,112,102,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;c.beginPath();c.arc(112,112,100,0,7);c.stroke();c.setLineDash([6,6]);c.beginPath();c.arc(112,112,30*k,0,7);c.stroke();c.setLineDash([]);c.fillStyle='#d8c391';c.fillRect(X(-1.6),Y(-20),3.2*k,20*k);c.fillStyle='#fff';for(const f of B.men){c.beginPath();c.arc(X(f[0]),Y(f[1]),5.5,0,7);c.fill()}
 if(line){c.strokeStyle='#ffd166';c.lineWidth=5;c.beginPath();c.moveTo(X(0),Y(0));for(let i=0;i<line.length;i+=8)c.lineTo(X(line[i][0]),Y(line[i][2]));c.stroke()}$('#fn').textContent=fieldName}

// ---------- Bowling ----------
const NB=.86,MT=[1.7,1.4,1.1],RUNUP={pace:-1.35,spin:-1.1},idle=()=>!!B&&!B.bat&&B.rel===undefined,zone=p=>p>NB?'No ball':p>.62?'Fast':p>.34?'Medium':'Slow';
function bowlPress(){if(mode!=='play'||paused||replay||!B||B.bat)return;if(B.wait){B.wait=false;$('#ty').hidden=$('#fd').hidden=true;$('#mt').className='on';B.m=0;$('#mt i').style.left='0%';$('#bo').textContent='Stop';$('#bl').textContent='Stop the marker. Past the green is a no ball';return}if(B.rel===undefined)stopMeter()}
/** The marker stays where it was stopped, and only then the bowler runs in */
function stopMeter(){B.rel=B.m;B.nb=B.rel>NB;$('#mt').className='on set';$('#bo').disabled=true;$('#bo').textContent=zone(B.rel);$('#bl').textContent=B.nb?'Too far, over the line':B.rel>.78?'Perfect':zone(B.rel)+' ball coming';navigator.vibrate?.(B.nb?60:15)}
function launch(){const m=B.nb?.4:B.rel>.78?0:B.rel>.62?.14:B.rel>.34?.22:.3,sp=.76+.24*min(1,B.rel/.8),mix2=abs(sp-(M.lastSp??sp))>.1?.006:0;M.lastSp=sp;const st=style(),b=E.aimBall(R,st,type,aim.L,aim.x,m,X.wearOf(M),bowlerNow().bowl,1+.03*purse.stats('ball')[0],sp);b.tc=E.timeAt(b,E.HITZ);B.b=b;const a=E.batAI(b,X.urge(M),X.skillOf(M),R,B.men,X.trick(M,b)+(bowlerNow().bowl-.6)*.012+(m<.12?.013:m<.35?.005:-.006)+mix2+.0009*purse.stats('ball')[1]);if(a)B.ai={...a,tin:max(.06,b.tc+a.err*b.slow-E.LEAD*b.slow)};
 $('#mt').className='';$('#bo').textContent='';$('#bw').hidden=true;$('#bl').textContent=B.nb?'No ball, over the line':m===0?'Perfect, '+b.kmh+' km/h':zone(B.rel)+', '+b.kmh+' km/h'}
const setAim=(x,L)=>{aim.x=clamp(x,-.7,.95);aim.L=clamp(L,.8,11);if(B?.wait)$('#bl').textContent=aim.L<2?'Yorker':aim.L<4.6?'Full':aim.L<7.6?'Good length':aim.L<9.4?'Short of a length':'Bouncer'};

// ---------- Where everything is at time t (0 = ball leaves the hand) ----------
const runT=(n)=>n*2.75+.35;
function runner(t,n,st=.35){let d=t-st;if(!n||d<0)return[0,0,1];const k=min(n,d/2.75),i=min(n-1,Math.floor(k)),f=k-i,e=f<.5?2*f*f*.7+f*.65:1-(2*(1-f)*(1-f)*.7+(1-f)*.65);const go=k<n;return[i%2?1-e:e,go?1:0,i%2?-1:1]}
const shortOf=(t,o,n)=>{if(o?.out!=='Run out')return t;const a=(o.start||.35)+E.RUN*(n-1);return t<=a||a+E.RUN*.86>=o.home?t:a+(t-a)/(o.home-a)*E.RUN*.86};
function ballPos(t){const b=B.b,o=B.out;
 if(t<0)return null;
 if(!B.path||t<B.tc){if(B.path||!o||t<B.tEnd)return E.ballAt(b,min(t,B.path?B.tc:9));if(o.out){const p=E.ballAt(b,B.tEnd),d=t-B.tEnd;return o.out==='LBW'?[p[0]-.1*d,max(E.R,p[1]-3*d*d),p[2]-.3-.5*min(d,.6)]:[p[0]+.5*d,max(E.R,p[1]+.6*d-4.9*d*d),p[2]+3*min(d,1)]}return null}
 const i=(t-B.tc)/E.DT,end=o.rope?B.path.length-1:o.t/E.DT;if(i<end){const a=B.path[min(B.path.length-1,Math.floor(i))],c=B.path[min(B.path.length-1,Math.floor(i)+1)];return mixA(a.slice(0,3),c.slice(0,3),i%1)}
 if(o.rope)return B.path.at(-1).slice(0,3);if(o.out==='Caught')return null;
 const rel=B.tc+o.rel,home=B.tc+o.home;if(t<rel)return null;if(t<home){const k=(t-rel)/(home-rel),h=min(5,(home-rel)*2.2);return[L(o.x,0,k),L(1.8,.8,k)+4*h*k*(1-k),L(o.z,o.throwTo,k)]}return o.out==='Run out'?[.1+(t-home)*.8,max(E.R,.6-(t-home)*2),o.throwTo+min(1,t-home)*(o.throwTo>0?1.5:-1.5)]:[.1,E.R,o.throwTo+.3]}
function draw(t){const b=B.b,o=B.out,s=B.swing,spin=b.kind==='spin';P.begin(cam);const LK=B.look,bp=ballPos(t),hitT=B.path?t-B.tc:-1;
 // Batter
 const rn=B.path&&o.out!=='Caught'&&!o.rope?o.tried||o.runs:0,[k1,mv,dir]=runner(shortOf(hitT,o,rn),rn,o?.start);const RS=(o?.start||.35)+.1;
 if(hitT>RS&&rn){const z=L(.1,-17.9,k1);batter(L(BX,-1.5,min(1,hitT-RS)),z,dir>0?PI:0,mv?carry(hitT*15,1):carry(0,.25),B.bl[0],B.bat)}
 else{let p;if(s&&t>=s.tin){const u=(t-s.tin)/max(.03,s.tc-s.tin);const post=max(0,(t-s.tc)/.105);p=keys(s.keys??=swingKeys(s),u<1?u:1+post)}
  else{const w=ss((t+.12)/.3),tap=t<-.2?max(0,sin(clock*5.2))*.05:0;p=lerpP({...STANCE,h:[.34,.8+tap,-.04]},LIFT,w)}
  if(B.isOut&&B.said)p={...p,nod:.5};batter(BX,.05,0,p,B.bl[0],B.bat)}
 const kz=L(-19.4,-1.2,k1),nw=rn&&hitT>RS-.1;batter(nw?1.5:-1.35,nw?kz:-19.4+min(.9,max(0,t+.3)*1.2)*(rn||hitT<0?1:0),nw?(dir>0?0:PI):0,nw&&mv?carry(hitT*15+1.6,1):carry(0,.2),B.bl[1],B.bat);
 // Bowler
 const vr=spin?3.2:6.1,bx=b.x0+.33;let bz=-19.35+(t<0?vr*t:vr*(1-Math.exp(-2.4*t))/2.4*.75);const act=spin?.42:.34;let bm={x:bx,z:bz,turn:0};
 if(o&&o.m===1&&B.path){bm=null}else if(idle())P.man(bx,bz,0,stand(clock,2),LK[1]);else if(t<-act)P.man(bx,bz,0,run(t*(spin?8.5:11.5),spin?.7:1),LK[1]);
 else{const k=clamp((t+act)/act,0,1),q=clamp(t/.3,0,1),th=L(PI*.55,PI*2.06,k)+q*2.1,sh=[-.17,1.42-q*.2,.12+q*.2],jump=sin(k*PI)*.14;const p={hip:[0,.88-q*.1,0],lean:[.06*k,-.02,L(-.1,.12,k)+q*.26],yaw:L(-1.1,.35,ss(k))+q*.6,legYaw:L(-.6,0,k),fl:[.06,jump*1.2*(1-k*.4)+(q?0:max(0,.3*sin(k*PI))),L(.1,.56,k)-q*.7],fr:[-.08,jump+q*.32*(1-q*.5),L(.05,-.46,k)+q*.85],hr:[sh[0]-.1,sh[1]+.56*cos(th),sh[2]+.56*sin(th)],hl:[.2,L(1.95,1.0,k)-q*.1,L(.4,.1,k)-q*.2],elbow:[0,-.2,-.3],up:jump*.8,nod:.05};if(q>=1&&t>.45){const w=ss((t-.45)/.4);P.man(bx,bz,0,lerpP(p,crouch(clock,1),w),LK[1])}else P.man(bx,bz,0,p,LK[1])}
 // Fielders
 let near=-1;if(o?.rope&&hitT>0){const q=B.path[B.path.rope];let d=99;B.men.forEach((f,i)=>{const e=hypot(f[0]-q[0],f[1]-q[2]);if(i&&e<d){d=e;near=i}})}
 B.men.forEach((f,i)=>{if(i===1&&bm)return;let[x,z]=i===1?[bx,bz]:f,tz=i===1?[bx,bz]:f;const face=(px,pz)=>atan2(px-x,pz-z);
  if(o&&hitT>0&&(o.m===i||near===i||o.dropped?.m===i&&o.m!==i)){const main=o.m===i,tgt=main?[o.x,o.z]:near===i?[B.path[B.path.rope][0]*.985,(B.path[B.path.rope][2]-E.CZ)*.985+E.CZ]:null;if(tgt){const d=hypot(tgt[0]-tz[0],tgt[1]-tz[1]),re=.22,go=max(0,hitT-re),gap=max(0,d-(main?.45:0)),dur=main?max(.05,o.t-re):gap/6.6,k=clamp(go/dur,0,1),e=gap/max(d,.01)*k;x=L(tz[0],tgt[0],e);z=L(tz[1],tgt[1],e);const moving=k>0&&k<1&&gap>.3,ang=face(tgt[0]+.001,tgt[1]);
    if(main&&hitT>o.t-.28){const lx=Math.hypot(o.x-x,o.z-z),hy=clamp(o.y,.12,2.25),reach=[0,hy,min(.5,lx)];const q=hitT-o.t;
     if(o.out==='Caught'){const c=q>.35&&B.isOut?{...stand(clock),hl:[.2,2.1+abs(sin(q*9))*.1,.05],hr:[-.2,2.1+abs(sin(q*9))*.1,.05],up:abs(sin(q*7))*.22}:{hip:[0,L(.86,.6,hy<.8?1:0),-.05],lean:[0,-.02,hy<.8?.35:.06],yaw:0,fl:[.16,0,.1],fr:[-.16,0,-.06],hl:[.06,hy,reach[2]],hr:[-.06,hy,reach[2]],nod:hy>1.6?-.6:.2};P.man(x,z,ang,c,LK[i]);if(q>=0)HELD=[x+sin(ang)*(q>.35?.05:reach[2]),q>.35?2.15+(c.up||0):hy+.05,z+cos(ang)*(q>.35?.05:reach[2])];return}
     const low={hip:[0,.55,-.1],lean:[0,-.08,.36],yaw:0,fl:[.18,0,.2],fr:[-.16,.03,-.25],hl:[.05,max(.08,hy),.45],hr:[-.05,max(.08,hy),.45],nod:.2};
     if(q<.18){P.man(x,z,ang,low,LK[i]);if(q>=0)HELD=[x+sin(ang)*.45,max(.08,hy),z+cos(ang)*.45];return}
     const ta=face(0,o.throwTo),w=clamp((hitT-(o.rel-.3))/.3,0,1),th=L(-2.6,.5,ss(w)),p={...stand(clock),lean:[0,0,L(-.12,.18,w)],yaw:L(-1,.35,w),fl:[.1,0,.38],fr:[-.1,0,-.22],hl:[.2,L(1.5,1,w),.35],hr:[-.26,1.44+.5*cos(th),.5*sin(th)],elbow:[0,-.2,-.4]};P.man(x,z,ta,p,LK[i]);if(hitT<o.rel){const c=cos(ta),n=sin(ta);HELD=[x-.26*c+p.hr[2]*n,p.hr[1],z+.26*n+p.hr[2]*c]}return}
    if(moving)return P.man(x,z,ang,run(hitT*14+i,1),LK[i]);if(near===i&&k>=1)return P.man(x,z,ang,stand(clock,i),LK[i])}}
  if(i===0){const got=!B.path&&t>0&&(!o||!o.out),g=E.ballAt(b,E.timeAt(b,z-.4)),w=got&&!spin?ss((t-b.tc+.05)/.18):got?ss((t-b.tc+.1)/.14):0,mx=got?clamp(g[0],-1.4,1.4)*w*.8:0,cr={hip:[0,.5,-.1],lean:[0,-.05,.24],yaw:0,fl:[.22,0,.05],fr:[-.22,0,.05],hl:[.08,.42,.42],hr:[-.08,.42,.42],nod:-.35};let p=cr;if(w)p=lerpP(cr,{...cr,hip:[0,clamp(g[1],.5,.85),-.08],hl:[.07,max(.15,g[1]),.42],hr:[-.07,max(.15,g[1]),.42]},w);if(B.isOut&&B.said)p={...stand(clock),hl:[.22,2.05,.05],hr:[-.22,2.05,.05],up:abs(sin(clock*8))*.2};P.man(x+mx,z,PI,p,LK[0]);if(got&&t>=(B.tEnd??99))HELD=[x+mx,max(.15,g[1]),z-.42];return}
  if(B.isOut&&B.said&&(i+7)%2)return P.man(x,z,face(0,0),{...stand(clock),hl:[.22,2.05,.05],hr:[-.22,2.05,.05],up:abs(sin(clock*7+i))*.2},LK[i]);
  if(t<-.3&&hypot(x,z)>14){const st=min(1.6,(t+3)*.6),a=face(0,0);return P.man(x+sin(a)*st*.6,z+cos(a)*st*.6,a,idle()?stand(clock,i):run(clock*4+i,.28),LK[i])}
  P.man(x,z,face(bp?.[0]&&hitT>.3?bp[0]:0,bp?.[0]&&hitT>.3?bp[2]:0),hitT>.6?stand(clock,i):crouch(clock,i),LK[i])});
 // Umpire
 let u={...stand(clock,3),hl:[.12,.98,-.16],hr:[-.12,.98,-.16]};if(B.said){if(o.runs===6&&o.rope)u={...u,hl:[.16,2.06,.05],hr:[-.16,2.06,.05]};else if(o.rope)u={...u,hr:[-.35+sin(clock*7)*.3,1.35,.4],hl:[.25,.86,.1]};else if(B.isOut)u={...u,hr:[-.16,2.06,.1]};else if(o.wide)u={...u,hl:[.74,1.42,0],hr:[-.74,1.42,0]}}P.man(-.55,-22.4,0,u,UMP);
 // Ball
 let q=bp;if(t<0){const th=t<-act?PI*.55:L(PI*.55,PI*2.06,(t+act)/act);q=t<-act?null:[bx-.27,1.42+.58*cos(th)+sin((t+act)/act*PI)*.11,bz+.12+.58*sin(th)]}if(!q&&HELD)q=HELD;HELD=null;
 if(q){const far=cam.position.distanceTo(VV(q)),r=max(.0365,far*clamp(innerHeight*.0031,1.9,3)*2*Math.tan(cam.fov*PI/360)/innerHeight);P.mainBall(q,r,t<0?0:t);P.shade(q[0],q[2],clamp(.42+q[1]*.05,.4,1.6),.03);
  const TR=trail(),tr=!replay&&hitT>0&&hitT<3?B.path:null;if(tr)for(let i=1;i<13;i++){const j=Math.floor(hitT/E.DT-i*2.6);if(j<0||j>=tr.length||(!o.rope&&hitT>o.t))break;P.ball(tr[j],r*(1-i/14)*.8,TR[i<5?0:1])}
  else if(!replay&&t>0&&hitT<0)for(let i=1;i<6;i++){const p=E.ballAt(b,t-i*.011);if(t-i*.011>0&&(!B.tEnd||t<B.tEnd))P.ball(p,r*(1-i/7),B.bat?'#f1ecd8':TR[0])}}
 P.end();LB=q||LB;
 const ro=o?.out==='Run out'?t-B.tc-o.home:0;stumps(sets[0],o?.out==='Bowled'?t-B.tEnd:o?.throwTo>0?ro:0);stumps(sets[1],o?.throwTo<0?ro:0);
 // Aids
 const fl=B.bat&&t>=0&&t<b.tc&&!s&&mode==='play',ez=!M||M.level<2;spot.visible=fl&&t<b.tb+.05&&ez||!B.bat&&mode==='play'&&t<(B.wait?9:b.tb);spot.scale.setScalar(B.bat?1:2.3);spot.position.set(B.bat?b.xb:aim.x,.03,B.bat?-b.L:-aim.L);const cp=E.ballAt(b,b.tc);ringIn.visible=ringOut.visible=fl&&ez;for(const g of[ringIn,ringOut])g.position.set(cp[0],.035,E.HITZ-.25);const left=(b.tc-leadT()-t)/b.slow;ringOut.scale.setScalar(clamp(.225+left*1.1,.12,1.5));ringOut.material.color.set(abs(left)<.045?'#7dffb0':'#ffd166')}
let HELD=null,LB=[0,1,0];

// ---------- Camera ----------
const cp=new T.Vector3(.5,2.5,8),cl=new T.Vector3(0,1,-12);let cf=0;
function camera(dt,t){let p,l,f=baseFov,k=3;const port=cam.aspect<.8;
 if(mode==='shop'||mode==='menu'){[p,l,f,k]=SHOW.cam(port)}
 else if(mode!=='play'){const a=clock*.05+.5;p=[sin(a)*34,8.5,cos(a)*34-10];l=[port?0:-6*cos(a),port?-5:6,-10+(port?0:6*sin(a))];f=port?62:46;k=1.5}
 else if(replay){const o=B.out,wk=B.isOut&&o.out!=='Caught',ro=o.out==='Run out'&&o.throwTo<0;p=ro?[5.2,1.5,-16.5]:wk?[3.6,1,-1.4]:[4.4,1.15,-2.6];const q=LB;l=ro?[0,.6,-19.6]:wk?[0,.6,.7]:t<B.tc+.05?[-.1,.95,-.2]:[L(-.1,q[0],.35),L(.95,q[1],.45),L(-.2,q[2],.35)];f=port?56:38;k=14;if(B.path&&t>B.tc+.08){const h=t-B.tc,A=ballPos(max(B.tc+.01,t-.06))||q,Z=ballPos(t+.06)||q;let dx=Z[0]-A[0],dz=Z[2]-A[2],n=hypot(dx,dz);if(n>.12)replay.d=[dx/n,dz/n];const d=replay.d||[0,-1],c=o.rope?[q[0]-d[0]*2.1,q[1]+.6,q[2]-d[1]*2.1]:[q[0]-d[0]*4.6,max(1.5,q[1]+.9),q[2]-d[1]*4.6],rr=hypot(c[0],c[2]-E.CZ);if(o.rope&&rr>73){replay.stop??=[...c];c.splice(0,3,...replay.stop)}const u=ss((h-.08)/.34);p=mixA(p,c,u);$('#vg').style.opacity=u;l=mixA(l,q,ss((h-.05)/.12));f=L(f,port?50:36,u);cp.set(...p);cl.set(...l);cf=f}}
 else if(!B.bat){const h=B.path?t-B.tc:-1,q=LB,st=B.swing&&B.path&&abs(atan2(q[0],-q[2]))<.85&&hypot(q[0],q[2])>7&&h>.2;if(st&&!B.side){B.side=q[0]>0?-1:1;B.snap=false}if(B.side){p=[B.side*34,11,-46];l=[q[0],max(.5,q[1]*.7),q[2]];f=port?58:42;k=6}else if(h>.12){p=[-.4,4.6+min(8,h*3),-33];l=mixA([0,.4,-3],[q[0],max(.4,q[1]*.7),q[2]],ss((h-.1)/.5));f=port?46:32;k=5}else{p=[-.55,port?4.9:4.3,-33.5];l=[0,port?.2:.35,-3];f=port?35:22;k=5}}
 else if(B.path&&t>B.tc+.05){const o=B.out,q=LB,h=t-B.tc,a=atan2(q[0],-q[2]),d=hypot(q[0],q[2]),near=min(1,h*1.1),bk=L(6.4,-min(d*.42,26),ss((h-.25)/2.2)),aa=a*ss((h-.22)*1.5),w=ss((h-.1)/.4);p=[sin(aa)*-bk+.5*(1-near),2.5+min(9,h*3.6),cos(aa)*bk];l=mixA(port?[.05,1.05,-9]:[.12,.85,-10],[q[0],max(.6,q[1]*.62),q[2]],w);f=clamp(baseFov-(d-20)*.22,baseFov*.62,baseFov);k=4.6}
 else{p=port?[.1,2.95,6.9]:[.3,2.6,6]; l=port?[.05,1.05,-9]:[.12,cam.aspect>1.9?.2:.85,-10];if(B.isOut&&B.said){p=[p[0]+.8,2,5]}k=B.fresh?5:3.2}
 if(!B?.snap){cp.set(...p);cl.set(...l);if(B)B.snap=true}
 const e=1-Math.exp(-dt*k),e2=1-Math.exp(-dt*k*1.7);cp.lerp(VV(p),e);cl.lerp(VV(l),e2);cf=L(cf||f,f,e);cam.position.copy(cp);cam.lookAt(cl);if(abs(cam.fov-cf)>.02){cam.fov=cf;cam.updateProjectionMatrix();W.px(innerHeight*dpr,cf)}}

// ---------- Loop ----------
function step(dt){clock+=dt;joy=mode==='end'?joy*.998:B?.said&&(B.out.rope||B.isOut&&!B.bat)?1:joy*.96;
 if(replay){const h=B.path?replay.t-B.tc:9;replay.t+=dt*(h<-.12?.7:h<.12?.22:replay.six?h<.5?.6:1:B.path&&h<9?.8:.45);if(replay.t>replay.end){endReplay();after()}return}
 if(mode!=='play')return;if(B.wait)return;if(idle()){B.m=min(1,B.m+dt/MT[M.level]);$('#mt i').style.left=B.m*100+'%';if(B.m>=1)stopMeter();return}if(hold>0&&tau<0){hold-=dt;return}
 if(!B.bat&&tau<0&&tau+dt>=0)launch();
 const b=B.b,p0=tau;let sc=1;if(tau>=-.05&&!B.path)sc=b.slow;if(B.path){const h=tau-B.tc;sc=h<.12&&B.swing.label==='Perfect'?.45:h>2.4?1.7:1.05}tau+=dt*sc;const x=t=>p0<t&&tau>=t;
 if(x(0)){$('#sp').textContent=b.kmh;if(B.bat)$('#bl').textContent=''}if(x(b.tb)&&(!B.path||b.tb<B.tc))SND.bounce();
 if(B.ai&&!B.swing&&tau>=B.ai.tin)commit(B.ai.shot,B.ai.err,tau);
 if(B.path&&!B.sound.h&&tau>=B.tc){B.sound.h=1;const s=B.swing;s.edge?SND.edge():SND.bat(s.q);if(s.q>.6&&!s.block)cheer(.2,.8);navigator.vibrate?.(s.edge?20:s.q>.8?45:25);radar(B.path)}
 if(!B.swing&&!B.out&&tau>b.tc+.06){B.out=E.past(b,false,R);B.tc=b.tc;finish()}
 if(B.out){const o=B.out,when=whenDone();{const c=canRun();$('#run').hidden=!c;if(c){const k=E.runRisk(o,o.runs?.35:max(.35,tau-B.tc));$('#run').textContent=k<.25?'Run, safe':k<.5?'Run, tight':'Run, risky'}}if(!B.said&&tau>=when){result();announce();if(o.out&&!B.path||o.out==='Run out')SND.stump();else if(!o.rope)SND.glove()}if(tau>=max(B.over,B.said?when+.75:99))after()}}
let lastT=0,slow=0,fr=0;function frame(n){requestAnimationFrame(frame);const dt=min(.05,(n-lastT)/1000||.016);lastT=n;if(!paused){step(dt);if(mode==='shop'||mode==='menu')showcase();else if(B)draw(replay?replay.t:tau);if(mode==='play'){const q=B.path&&tau>B.tc+.05?LB:null;q&&hypot(q[0],q[2]+7)>13?W.focus(q[0],q[2],15):W.focus(0,-7,16)}camera(dt,replay?replay.t:tau);W.tick(clock,joy);fr++;slow+=dt;if(slow>3){if(fr/slow<42){if(dpr>1.3){dpr=max(1.3,dpr-.35);size()}else if(P.far>12){P.far=12}else if(ren.shadowMap.enabled&&fr/slow<34){ren.shadowMap.enabled=false;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}else if(dpr>1){dpr=1;size()}}slow=fr=0}}ren.render(scene,cam)}

// ---------- Controls ----------
const setLoft=()=>$('#lf').setAttribute('aria-pressed',loft);$('#lf').onclick=()=>{loft=!loft;setLoft()};$('#df').onpointerdown=e=>{e.preventDefault();swing({ang:0,block:true})};
let dn=null;const ray=new T.Raycaster,gp=new T.Plane(new T.Vector3(0,1,0),0),drag=e=>{ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const q=ray.ray.intersectPlane(gp,new T.Vector3);if(q)setAim(q.x,-q.z)};
cvs.addEventListener('pointerdown',e=>{if(replay){replay.t=9e9;return}if(mode==='play'&&B&&!B.bat){if(B.wait){dn='aim';drag(e)}else bowlPress();return}dn=[e.clientX,e.clientY]});
addEventListener('pointermove',e=>{if(!dn)return;if(dn==='aim'){if(B?.wait)drag(e);return}const x=e.clientX-dn[0],y=e.clientY-dn[1];if(hypot(x,y)>26){swing({ang:atan2(x,-y)*180/PI,loft});dn=null}});addEventListener('pointerup',()=>dn=null);addEventListener('pointercancel',()=>dn=null);
$('#rp').onclick=()=>{if(replay)replay.t=9e9};$('#bo').onpointerdown=e=>{e.preventDefault();bowlPress()};$('#run').onpointerdown=e=>{e.preventDefault();riskRun()};$('#ty').onclick=e=>{const t=e.target.dataset?.t;if(!t)return;type=t;for(const b of $('#ty').children)b.setAttribute('aria-pressed',b.dataset.t===t)};
$('#fd').onclick=()=>{if(!B?.wait)return;const f=X.fields(M);fieldName=M.field=f[(f.indexOf(fieldName)+1)%f.length];B.men=menNow();radar()};
const K={};addEventListener('keydown',e=>{if(e.repeat&&!(B?.wait&&/^Arrow/.test(e.key)))return;K[e.key]=1;if(mode!=='play')return;if(/^Arrow| $/.test(e.key))e.preventDefault();const k=e.key.toLowerCase();if(k==='p'||k==='escape')return pause(!paused);if(paused)return;
 if(e.key===' '||e.key==='Enter'){if(replay){replay.t=9e9;return}if(e.key==='Enter'&&document.activeElement.tagName==='BUTTON')return;if(!B.bat)return bowlPress();const x=(K.ArrowRight||0)-(K.ArrowLeft||0),y=(K.ArrowUp||0)-(K.ArrowDown||0);swing({ang:x||y?atan2(x,y)*180/PI:0,loft});return}
 if(B.bat){if(k==='l'){loft=!loft;setLoft()}if(k==='d')swing({ang:0,block:true});if(k==='r')riskRun()}else if(B.wait){const n=E.TYPES[style()][+k-1];if(n){type=n[0];for(const b of $('#ty').children)b.setAttribute('aria-pressed',b.dataset.t===type)}if(k==='f')$('#fd').click();
  // The camera looks from behind the bowler, so right on screen is towards the leg side
  const s={arrowleft:[.06,0],arrowright:[-.06,0],arrowup:[0,-.3],arrowdown:[0,.3]}[k];if(s)setAim(aim.x+s[0],aim.L+s[1])}});addEventListener('keyup',e=>{delete K[e.key]});
function pause(v){if(mode!=='play')return;paused=v;$('#ps').hidden=$('#psk').hidden=M.mode==='quick';$('#paused').hidden=!v;ac&&(v?ac.suspend():ac.resume())}$('#pz').onclick=()=>pause(true);$('#res').onclick=()=>pause(false);document.addEventListener('visibilitychange',()=>document.hidden&&pause(true));
function menu(){paused=false;ac?.resume();endReplay();if(M)keep();mode='menu';joy=0;msg();$('#paused').hidden=true;sheets('menu');lobby();paint()}
// ---------- Menu and shop: your player stands on the field in your gear ----------
const HERO={hip:[0,.9,0],lean:[0,-.005,.03],yaw:.12,legYaw:0,fl:[.13,0,.06],fr:[-.12,0,-.04],h:[-.03,.875,.31],d:[.02,-.99,.12],n:[0,0,1],head:.05,nod:.02,elbow:[0,-.3,-.7]};
const SHOW={x:7,z:-6,k:'menu',spin:0,cam(port){const k=SHOW.k,t=clock;if(k==='ground'){const a=t*.09+.4;return[[sin(a)*46,13,cos(a)*46-10],port?[-2*sin(a),-7,-10]:[-9*cos(a),9,-10+9*sin(a)],port?66:50,2]}
 const ball=k==='ball',d=ball?2.6:k==='bat'?3.6:4.3,h=ball?1.0:1.25,off=port?0:(ball?-.62:-1.0)*max(1,cam.aspect/1.72),y=port?(ball?.45:.28):ball?.95:.92;return[[SHOW.x+(port?0:off*.55),h+.1,SHOW.z+d],[SHOW.x+off,port?y-.12:y,SHOW.z],port?(ball?52:48):36,4]}};
let heroSet='';function lobby(){SHOW.k='menu';const t=store.you,k=[t,store.opp,store.use.kit].join();dress(t,store.opp,t,false);gear();W.set(purse.using('ground').id);W.look('night');W.wear(0);P.sun(false);heroSet=k;const a=X.team(t),b=X.team(store.opp);W.paint([a.c,a.y],[b.c,b.y])}
function showcase(){P.begin(cam);const k=SHOW.k,{x,z}=SHOW;W.focus(x,z,5);if(k==='ball'){const q=[x,1.02+sin(clock*1.4)*.03,z];P.mainBall(q,.34,clock*.05);const T2=purse.item('ball',SHOW.id||store.use.ball).trail;for(let i=1;i<26;i++)P.ball([x+.30+i*.05,q[1]+sin(clock*3-i*.3)*.03,z-i*.04],.09*(1-i/27),T2[i<6?0:1]);P.shade(x,z,1.4)}
 else if(k!=='ground'){backs([[store.you,2]]);const turn=k==='kit'?clock*.7:k==='bat'?sin(clock*.6)*.5:.12;if(k==='kit')P.man(x,z,turn,stand(clock),{...kit(store.you,2,{cell:0,near:1})});else if(k==='bat'){const a=clock*.9,h=[-.05,1.12,.36];batter(x,z,-.25,{...HERO,h,d:[-.30,.93,.2],n:[sin(a),0,cos(a)],elbow:[0,-.8,-.3],head:.3},{...batLook(store.you,2,0),near:1},true)}else batter(x,z,turn,{...HERO,hip:[0,.9+sin(clock*1.6)*.004,0]},{...batLook(store.you,2,0),near:1},true)}
 P.end();for(const o of[ringIn,ringOut,spot])o.visible=false}
const thumbs={};function thumb(c,k,i){const x=c.getContext('2d');if(k==='bat'){x.save();x.translate(44,44);x.rotate(.62);const s=i.skin;x.fillStyle=s.c1;x.fillRect(-4,-46,8,26);x.fillStyle=s.art==='full'?s.c1:s.wood||'#e6cc98';x.beginPath();x.roundRect(-11,-24,22,66,7);x.fill();x.fillStyle=s.c2;x.fillRect(-11,-18,22,9);x.fillStyle=s.art==='full'?s.c2:s.c1;x.fillRect(-4,-4,8,34);x.restore()}
 else if(k==='ball'){const g=x.createRadialGradient(34,32,4,44,44,32);g.addColorStop(0,'#fff');g.addColorStop(1,i.trail[1]);x.fillStyle=g;x.beginPath();x.arc(44,44,29,0,7);x.fill();x.strokeStyle='rgba(20,20,30,.6)';x.lineWidth=2;for(const o of[-4,4]){x.beginPath();x.ellipse(44+o,44,9,29,.35,0,7);x.stroke()}}
 else if(k==='kit'){const t=X.team(store.you),key=i.id+t.id;if(!thumbs[key]){const q=document.createElement('canvas');q.width=q.height=512;const d=q.getContext('2d');d.fillStyle=t.c;d.fillRect(0,0,512,512);DESIGNS[i.id](d,t.c,t.y);thumbs[key]=q}x.beginPath();x.moveTo(30,12);x.lineTo(58,12);x.lineTo(82,26);x.lineTo(74,42);x.lineTo(63,37);x.lineTo(63,80);x.lineTo(25,80);x.lineTo(25,37);x.lineTo(14,42);x.lineTo(6,26);x.closePath();x.save();x.clip();x.drawImage(thumbs[key],90,60,332,440,4,8,80,76);x.restore();x.strokeStyle='rgba(255,255,255,.35)';x.stroke()}
 else{const S={arena:['#0b1c2b','#ffd166'],hill:['#7fb8dd','#2f6b3a'],harbour:['#8fd0e6','#1d6f93'],dome:['#1a1208','#ffcf5a'],desert:['#f0a868','#b9793a']}[i.id];x.beginPath();x.roundRect(6,14,76,60,8);x.save();x.clip();x.fillStyle=S[0];x.fillRect(0,0,88,88);x.fillStyle=S[1];x.beginPath();x.ellipse(44,56,42,22,0,PI,0);x.fill();x.fillStyle='#4f9a48';x.beginPath();x.ellipse(44,62,34,13,0,0,7);x.fill();x.fillStyle='#d8c391';x.fillRect(41,55,6,14);x.restore()}}
const mall=shopUI({store,save,w:purse,thumb,back:menu,onUse(){dress(store.you,store.opp,store.you,false);gear();audio();hitS(1500,.12,.25,.1,'sine')},show(k,id){SHOW.k=k==='coins'?'menu':k;SHOW.id=id;
 if(k==='kit'){const u=store.use.kit;store.use.kit=id;dress(store.you,store.opp,store.you,false);store.use.kit=u}else dress(store.you,store.opp,store.you,false);if(k==='bat')P.wood({name:'FLC',c1:'#a83a3a',c2:'#26333f'},purse.item('bat',id).skin);else gear();W.set(k==='ground'?id:purse.using('ground').id);if(k==='ground')W.look(LK2[id]);else W.look('night')}}),LK2={arena:'night',hill:'day',harbour:'dusk',dome:'night',desert:'dusk'};
function openShop(t){if(M)keep();audio();mode='shop';msg();sheets('shop');P.sun(false);mall.open(t)}
$('#shopb').onclick=()=>openShop();$('#day').onclick=()=>{audio();if(purse.claim()){hitS(1500,.12,.25,.1,'sine');paint()}};
$('#quit').onclick=menu;$('#ps').onclick=()=>{pause(false);const b=()=>{sheets('play');mode='play'};board(b)};$('#psk').onclick=()=>{$('#paused').hidden=true;paused=false;if(B.done&&X.cur(M).end)return;skip(X.cur(M).balls%6||!B.done?1:0)};
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{audio();b.dataset.m==='quick'?quick():setup(b.dataset.m)});
$('#cont').onclick=()=>{const m=saved();if(!m)return paint();M=m;audio();const I=X.cur(M);scene2();if(I.end)breakCard();else if(I.balls&&I.balls%6===0&&!I.over.length&&M.lastOver)overCard(false);else begin()};
function paint(){const m=saved();$('#coins').textContent=num(store.coins);$('#day').hidden=!purse.daily();for(const q of['odi','test'])$('[data-m='+q+']').classList.toggle('lk',!APP);$('#trl').hidden=APP;if($('.hm'))$('.hm').hidden=APP;$('#cont').hidden=!m;if(m){const I=m.inn.at(-1);$('#cont').textContent='Continue '+({t20:'T20',odi:'ODI',test:'Test'})[m.mode]+': '+I.bat+' '+I.runs+'/'+I.wk}$('#rec').textContent=store.rec?'Your record: '+store.rec.w+' won, '+store.rec.l+' lost'+(store.rec.d?', '+store.rec.d+' drawn or tied':'')+'.':'';$('#qt').textContent='Chase '+store.target+' off 6 balls';for(const b of document.querySelectorAll('#kind button'))b.setAttribute('aria-pressed',b.dataset.v===store.kind);for(const b of document.querySelectorAll('#lvl button'))b.setAttribute('aria-pressed',+b.dataset.v===store.lvl);$('#sn').textContent=store.snd?'Sound on':'Sound off'}
for(const b of document.querySelectorAll('#kind button'))b.onclick=()=>{store.kind=b.dataset.v;save();paint()};for(const b of document.querySelectorAll('#lvl button'))b.onclick=()=>{store.lvl=+b.dataset.v;save();paint()};$('#sn').onclick=()=>{store.snd=!store.snd;save();if(master)master.gain.value=store.snd?.9:0;paint()};
B={b:E.makeBall(R,'pace',0),bat:true,men:E.FIELDS.Balanced.map(a=>[...a]),swing:null,out:null,path:null,snap:false};B.b.tc=E.timeAt(B.b,E.HITZ);B.tb='BAN';B.tw='IND';B.strikers=[0,1];B.cb=8;dressMen();tau=-9;W.screen('FLOODLIGHT','Cricket','T20, ODI and Test');menu();
window.__fl={get s(){return{mode,paused,tau,M,replay:!!replay,out:B.out,swing:B.swing&&{hit:B.swing.hit,name:B.swing.name,err:B.swing.err,label:B.swing.label},tc:B.b.tc,slow:B.b.slow,ball:B.b.name,ideal:B.b.tc-leadT(),calls:ren.info.render.calls,tris:ren.info.render.triangles,dpr}},swing,set ball(o){Object.assign(B.b,o)},freeze(v){paused=v},run(sec,until){for(let i=0;i<sec*60;i++){step(1/60);if(until?.())return true}},skip(){if(replay)replay.t=9e9},get E(){return E},get X(){return X},get aim(){return aim},press:bowlPress,riskRun,canRun,skipOvers:skip,setAim,LB:()=>LB,redraw(t){draw(t);ren.render(scene,cam)},at(t){tau=t;draw(t);for(let i=0;i<60;i++)camera(.05,t);ren.render(scene,cam)},get B(){return B},purse,store,openShop,cam,ren,W,P,back(){if(mode==='shop'){menu();return true}if(mode==='play'){pause(!paused);return true}if(mode==='card'||mode==='end'){menu();return true}return false}};
requestAnimationFrame(frame);
