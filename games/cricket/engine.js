// Rules and physics only. No drawing here, so it can be tested without a browser.
// Axes: x = off side (+) for a right-hander, y = up, z = 0 at the batter, minus towards the bowler.
export const G=9.81,R=.036,STUMP=1.22,REL=-18.9,HITZ=-.35,CZ=-10,ROPE=66,DT=1/120,LEAD=.12;
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=(r,a,b)=>a+(b-a)*r(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),D=Math.PI/180;

// Fielders in order: keeper, bowler, then nine others
const KB=[[.4,10.5],[-1,-17]];
export const FIELDS={
 'New ball':[...KB,[2.9,11.2],[5,10.4],[26,-3],[23,-20],[8,-28],[-10,-27],[-25,-10],[-34,38],[28,40]],
 'Powerplay ring':[...KB,[2.9,11.2],[26,2],[25,-14],[13,-30],[-11,-32],[-26,-18],[-24,4],[-52,-26],[26,42]],
 'Balanced':[...KB,[2.9,11.2],[27,-3],[25,-24],[10,-36],[-15,-68],[-50,-32],[-27,2],[-34,38],[28,40]],
 'Off side packed':[...KB,[2.9,11.2],[29,2],[27,-14],[22,-32],[50,-38],[12,-68],[-14,-36],[-46,-30],[-33,38]],
 'Boundary riders':[...KB,[26,-6],[52,-28],[18,-69],[-20,-68],[-54,-26],[-40,30],[24,3],[-12,-34],[-24,-14]],
 'Slips and gully':[...KB,[2.5,11.4],[4.3,11],[6.1,10.2],[10,5],[27,-8],[14,-33],[-13,-33],[-26,-6],[-34,38]],
 'Close catchers':[...KB,[1.6,3.2],[-3.4,-3.6],[4,-4],[26,-10],[15,-32],[-14,-33],[-26,-8],[-50,-28],[-26,36]]};
export const outside=f=>FIELDS[f].filter(a=>Math.hypot(a[0],a[1]-CZ)>30).length;
export const SPIN_KEEP=[.3,3.4];

const PLANS={
 pace:[['Good length',5.6,7.8,.30],['Full',2.8,4.4,.22],['Yorker',.7,1.7,.12],['Bouncer',9.6,11.4,.12],['Slower ball',4.6,7,.12],['Short of length',7.8,9.4,.12]],
 spin:[['Off break',3.4,5.6,.40],['Leg break',3.4,5.6,.30],['Arm ball',3,5,.15],['Flighted',2.2,3.4,.15]]};
const build=(o)=>{const{L,v,v2,x0,xb,sw,h0,e,dev}=o,tb=(-L-REL)/v,vy0=(R-h0+G/2*tb*tb)/tb;return{...o,tb,vy0,vy1:-(vy0-G*tb)*e,vx2:(xb-x0-4*sw)/tb+dev,slow:o.kind==='spin'?.8:.6}};
// What the person can bowl: name, speed range, swing, turn, bounce
export const TYPES={
 pace:[['Fast',136,146,0,0],['In swing',130,138,.24,0],['Out swing',130,138,-.24,0],['Slower',104,113,0,0],['Cutter',122,130,0,-1.1]],
 off:[['Off break',80,90,0,-1.35],['Arm ball',90,98,-.1,.1],['Flighted',72,78,0,-1.7]],
 leg:[['Leg break',78,88,0,1.35],['Googly',78,86,0,-1.1],['Flighted',72,78,0,1.7]]};
/** A ball aimed by the person. miss: 0 = perfect release, 1 = poor. sp: share of the full speed */
export function aimBall(r,style,type,L,xb,miss,wear=0,pace=.5,mv=1,sp=1){
 const t=TYPES[style].find(a=>a[0]===type)||TYPES[style][0],kind=style==='pace'?'pace':'spin',spin=kind==='spin',g=()=>(r()+r()+r()-1.5)*1.15;
 const kmh=(mix(r,t[1],t[2])+(pace-.5)*6)*sp,v=kmh/3.6*.93;
 return build({name:type,kind,kmh:Math.round(kmh),L:clamp(L+g()*(.35+miss*3.2),.6,12.5),xb:xb+g()*(.05+miss*.42),v,v2:v*(spin?.82:.88),x0:.48,h0:spin?2.15:2.2,e:(spin?.62:.55)+g()*.07*wear,sw:t[3]*mv*(1-miss*.6),dev:(t[4]*mv*(1-miss*.4)+g()*.25)*(1+(spin?.75:.35)*wear)})}
export function makeBall(r,kind='pace',level=1,wear=0,style='off'){
 let k=r(),plan;for(plan of PLANS[kind]){k-=plan[3];if(k<0)break}
 const name=plan[0],L=mix(r,plan[1],plan[2]),spin=kind==='spin';
 let kmh=spin?mix(r,78,92):mix(r,128,142)+level*3;if(name==='Slower ball')kmh=mix(r,104,114);if(name==='Arm ball')kmh+=8;
 const v=kmh/3.6*.93,x0=mix(r,.3,.65),h0=spin?2.15:2.2,e=(spin?.62:.55)+(r()-.5)*.14*wear,v2=v*(spin?.82:.88);
 const wide=r()<.035,xw=wide?(r()<.6?mix(r,1.12,1.35):mix(r,-.95,-.8)):name==='Yorker'?mix(r,-.12,.2):mix(r,-.16,.5);
 const sw=spin?0:mix(r,-.22,.22)*(level*.35+.5),turn=(name==='Leg break')!==(style==='leg')?-1:1,dev=(spin&&name!=='Arm ball'?turn*(style==='leg'?1:-1)*mix(r,.9,1.7):mix(r,-.5,.5)*(level*.4+.3))*(1+(spin?.75:.35)*wear);
 const tb=(-L-REL)/v,tp=L/v2,xb=(xw+(x0+4*sw)*tp/tb-dev*tp)/(1+tp/tb);
 return build({name:style==='leg'&&spin?{'Off break':'Leg break','Leg break':'Googly'}[name]||name:name,kind,kmh:Math.round(kmh),L,v,v2,x0,xb,sw,h0,e,dev})}
export function ballAt(b,t){
 if(t<b.tb){const u=t/b.tb;return[b.x0+(b.xb-b.x0)*u+4*b.sw*u*(1-u),b.h0+b.vy0*t-G/2*t*t,REL+b.v*t]}
 const s=t-b.tb;let y=R+b.vy1*s-G/2*s*s;if(y<R)y=R;return[b.xb+b.vx2*s,y,-b.L+b.v2*s]}
export const timeAt=(b,z)=>z<-b.L?(z-REL)/b.v:b.tb+(z+b.L)/b.v2;

// ang: 0 straight, + off side, - leg side, 180 behind the keeper
export function shotName(ang,loft,y){const a=Math.abs(ang),off=ang>0;
 const n=a<14?'Straight drive':a<48?(off?'Cover drive':'On drive'):a<112?(off?(y>.6?'Square cut':'Square drive'):(y>.6?'Pull shot':'Flick')):off?'Late cut':'Leg glance';
 return loft?(a<48?'Lofted '+n.toLowerCase():a<112&&!off?'Slog sweep':'Lofted '+n.toLowerCase()):n}

const WIN=[1.4,1,.75];
/** err = seconds between the swing and the ball, minus is early. gear: [power, timing] of the bat, 0 to 10 */
export function strike(b,shot,err,r,level=1,gear=[0,0]){
 const[x,y]=ballAt(b,timeAt(b,HITZ)),e=err/WIN[level]/(1+.02*gear[1]),a=Math.abs(e);
 const label=a<.04?'Perfect':a<.085?'Good':e<0?'Early':'Late';
 if(shot.block){if(a>.19||x>.75||x<-.6)return{hit:false,label,name:'Defend'};
  const g=mix(r,-35,45)*D,p=mix(r,2,5);return{hit:true,label:a<.12?'Solid':label,name:'Defend',q:.5,from:[x,y,HITZ],v:[Math.sin(g)*p,-.8,-Math.cos(g)*p]}}
 const name=shotName(shot.ang,shot.loft,y);
 if(a>.165||x>1.05||x<-.75)return{hit:false,label,name};
 const line=clamp((x-.08)*100,-45,60),sq=Math.abs(shot.ang)>=50;
 let fit=1-Math.min(.45,Math.abs(shot.ang-line)/330);
 if(y>.85&&!sq)fit-=.22;if(y<.42&&sq)fit-=.2;if(b.L<1.8)fit-=shot.loft?.3:.12;fit=clamp(fit,.3,1);
 const tq=a<.04?1:clamp(1-(a-.04)/.15,.12,1),q=tq*fit;
 let ang=shot.ang+e*190+(r()-.5)*(6+(1-q)*22),el,p,edge=false;
 if(a>.105&&r()<.42||q<.3&&r()<.5){edge=true;ang=e<0?-mix(r,120,168):mix(r,142,178);p=mix(r,15,25);el=mix(r,-4,14)}
 else if(shot.loft){p=36*(.46+.54*tq)*(.58+.42*fit)*(.96+r()*.06)*[1.06,1,.98][level];el=36+(1-tq)*24+(r()-.5)*9;if(b.L<1.8)el-=14}
 else{p=35*(.4+.6*tq)*(.55+.45*fit);el=r()<(1-q)*.42?mix(r,8,24):mix(r,-5,1.5)}
 if(!edge)p*=1+.009*gear[0];const g=ang*D,h=Math.cos(el*D)*p;
 return{hit:true,edge,label,name:edge?(e<0?'Inside edge':'Outside edge'):name,q,ang,from:[x,y,HITZ],v:[Math.sin(g)*h,Math.sin(el*D)*p,-Math.cos(g)*h]}}

export function flight(from,v){
 let[x,y,z]=from,[a,b,c]=v,air=true;const p=[[x,y,z,1]];let rope=0;
 for(let i=1;i<DTMAX;i++){
  const s=Math.hypot(a,b,c),k=.0072*s*DT;a-=a*k;b-=b*k+G*DT;c-=c*k;
  x+=a*DT;y+=b*DT;z+=c*DT;
  if(y<=R){y=R;if(air)air=false;if(b<-1.2){b*=-.42;a*=.92;c*=.92}else{b=0;const h=Math.hypot(a,c),n=Math.max(0,h-2.9*DT);if(h>0){a*=n/h;c*=n/h}}}
  p.push([x,y,z,air?1:0]);
  if(!rope&&Math.hypot(x,z-CZ)>=ROPE){rope=i;p.six=air;p.rope=i}
  if(rope&&i>rope+150||Math.hypot(a,b,c)<.15)break}
 return p}
const DTMAX=1400;

/** Follows the ball and returns what happened: runs, boundary or a catch */
export function field(path,men,r,level=1){
 let best=null;const spd=6.3+level*.35,skip=new Set;let dropped=null;
 for(let i=6;i<path.length&&!best;i++){
  const t=i*DT,[x,y,z,air]=path[i];if(path.rope&&i>=path.rope)break;if(y>2.45)continue;
  for(let m=0;m<men.length;m++){if(skip.has(m))continue;
   const f=men[m],keep=m===0,d=Math.hypot(x-f[0],z-f[1]),react=keep||d<14?.16:.34,run=Math.max(0,t-react)*spd,reach=keep?1.35:1.15;
   if(d>run+reach)continue;
   const j=Math.max(0,i-8),vel=Math.hypot(x-path[j][0],y-path[j][1],z-path[j][2])/((i-j)*DT),stretch=d>run+.5;
   if(air){const pr=clamp((keep?.93:.95)-(t<.9?(vel-13)*.03:0)-(stretch?.3:0),.12,.97);
    if(r()<pr){best={t,m,x,y,z,out:'Caught'};break}skip.add(m);dropped={t,m};continue}
   if(t<1.3&&vel>17&&r()<clamp((vel-17)*.055+(stretch?.35:0),0,.85)){skip.add(m);continue}
   best={t,m,x,y,z};break}}
 // Ball has stopped: the nearest man walks over and picks it up
 if(!best&&!path.rope){const e=path.at(-1);men.forEach((f,m)=>{const t=Math.max(path.length*DT,.34+Math.max(0,Math.hypot(e[0]-f[0],e[2]-f[1])-1)/spd);if(!best||t<best.t)best={t,m,x:e[0],y:e[1],z:e[2]}})}
 if(best?.out)return{...best,runs:0,end:best.t+1.4,dropped:null};
 if(!best){const t=path.rope*DT;return{t,runs:path.six?6:4,rope:true,end:t+1.2,dropped}}
 const end=path.at(-1),near=!path.rope&&Math.hypot(end[0],end[2])<9;
 const bat=Math.hypot(best.x,best.z-STUMP),bowl=Math.hypot(best.x,best.z+20.12),far=Math.min(bat,bowl),T=best.t+.75+far/26;
 const runs=T<3.5||near?0:Math.min(3,1+Math.floor((T-3.5)/3.15)),wait=best.t+.55;
 return{...best,runs,throwTo:bat<bowl?STUMP:-20.12,rel:wait,home:wait+far/26,end:Math.max(wait+far/26,runs?.35+runs*2.75:0)+.5,dropped}}

/** Ball went past the bat */
export function past(b,tried,r){
 const[x,y]=ballAt(b,timeAt(b,STUMP)),hit=Math.abs(x)<.15&&y<.75;
 if(hit){const legal=b.xb>-.13,front=tried&&legal&&y<.62&&r()<.3;return{out:front?'LBW':'Bowled',runs:0}}
 const[bx]=ballAt(b,timeAt(b,0));if(bx>.98||bx<-.72)return{runs:1,wide:true};
 return{runs:0}}

export const RUN=2.75,runDone=n=>.35+RUN*n;
/** Chance of a run out when asking for one more run */
export const runRisk=(o,start=.35)=>{const late=start+RUN*(o.runs+1)-o.home;return late<0?.02:clamp(.08+late*.3,.08,.85)};
/** One more run than is safe. Returns the outcome with either the run or a run out. */
export function extraRun(o,r,start=.35){const n=o.runs+1,late=start+RUN*n-o.home;const q={...o,tried:n};
 if(r()<runRisk(o,start))return{...q,start,out:'Run out',end:Math.max(o.home,o.t+.6)+1.3};
 return{...q,runs:n,start,missed:late>.15,end:Math.max(o.home,start+RUN*n)+.4}}

// ---------- Computer batter ----------
/** agg 0 (block everything) to 1 (swing at everything), skill 0 to 1, trick: how much the ball surprised the batter */
export function batAI(b,agg,skill,r,men,trick=0){
 const[x,y]=ballAt(b,timeAt(b,HITZ)),g=()=>(r()+r()+r()+r()-2)*1.73,yk=b.L<1.8,stumps=Math.abs(ballAt(b,timeAt(b,STUMP))[0])<.2;
 if(x>.36&&!stumps&&r()<(1-agg)*.75-.1)return null;
 let sd=.071-.034*skill+trick+(yk?.014:0)+(b.L>9?.006:0)+(b.kind==='spin'?Math.abs(b.dev)*.0045:Math.abs(b.sw)*.03);
 if(r()<.055+.05*(1-skill)+trick*1.4+(yk?.03:0))sd*=2.6;
 const err=g()*sd,k=r();
 if(k<(1-agg)*(1-agg)*.93+(yk?.16:0))return{shot:{ang:0,block:true},err:err*.9};
 const loft=r()<Math.max(.012,agg-.22)*.62*(yk?.4:1);
 let base=y>.85?(x>.12?78:-80):x>.22?32:x<.02?-38:(r()<.5?18:-22);if(loft&&y<.85&&r()<.4)base=-60;
 let ang=base,best=-1;for(let i=0;i<1+Math.round(skill*3);i++){const a=base+(r()-.5)*56,gap=Math.min(...men.slice(1).map(f=>Math.abs(((Math.atan2(f[0],-f[1])/D-a+540)%360)-180)*(Math.hypot(f[0],f[1])>45?(loft?.8:1.5):(loft?2.4:1))));if(gap>best){best=gap;ang=a}}
 return{shot:{ang,loft},err}}
/** A whole ball played by the computer on both sides */
export function autoBall(b,men,agg,skill,r,trick=0){
 const a=batAI(b,agg,skill,r,men,trick);if(!a)return past(b,false,r);
 const s=strike(b,a.shot,a.err,r,1);if(!s.hit)return past(b,true,r);if(s.edge&&r()<.4){const p=past(b,true,r);if(p.out==='Bowled')return p}
 let o=field(flight(s.from,s.v),men,r,1);if(!o.out&&!o.rope&&o.runs<3&&r()<.002+.022*agg)o=extraRun(o,r);return{...o,edge:s.edge}}
