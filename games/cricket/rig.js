// Everyone and everything that moves: players, bats, pads, helmets, caps, the ball and shadows
import * as T from './three.module.min.js';
import{Squad}from'./player.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0),{sin,cos,PI,abs,max,min,hypot}=Math,v=a=>V(a[0],a[1],a[2]);
export const cv=(w,h,f,rgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(rgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
/** A grid bent into shape. f(u,v) gives a point; c is its colour, k closes it round */
function surf(nu,nv,f,c=[1,1,1],uv){const p=[],t=[],k=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,w=j/nv;p.push(...f(u,w));t.push(...(uv?uv(u,w):[u,w]));k.push(...(typeof c==='function'?c(u,w):c))}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.setIndex(ix);g.computeVertexNormals();return g}
const join=gs=>{const o=new T.BufferGeometry,q={position:[],normal:[],uv:[],color:[]},ix=[];let n=0;for(const g of gs){const m=g.attributes.position.count;for(const k in q){const a=g.attributes[k];if(a)q[k].push(...a.array);else for(let i=0;i<m;i++)q[k].push(1,1,1)}const I=g.index?[...g.index.array]:[...Array(m).keys()];ix.push(...I.map(i=>i+n));n+=m}for(const k in q)o.setAttribute(k,new T.Float32BufferAttribute(q[k],k==='uv'?2:3));o.setIndex(ix);return o};
const tube=(pts,r,n=20,c=[1,1,1])=>{const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v)),n,r,6);const m=g.attributes.position.count,k=[];for(let i=0;i<m;i++)k.push(...c);g.setAttribute('color',new T.Float32BufferAttribute(k,3));return g};
const lerp=(xs,ys,x)=>{let i=0;while(i<xs.length-2&&x>xs[i+1])i++;const k=max(0,min(1,(x-xs[i])/(xs[i+1]-xs[i]))),e=k*k*(3-2*k);return ys[i]+(ys[i+1]-ys[i])*e};

export function rig(scene,data){
 const sq=new Squad(scene,data.buf,data.info,data.texs),I=data.info,J=I.joints,pools={};
 const mat=(o={})=>new T.MeshStandardMaterial({roughness:.7,vertexColors:true,side:T.DoubleSide,...o});
 const pool=(k,g,m,n,sh=true)=>{const i=new T.InstancedMesh(g,m,n);i.frustumCulled=false;i.castShadow=sh;i.setColorAt(0,new T.Color(1,1,1));i.count=0;scene.add(i);pools[k]={i,n:0}};
 // Hats, shaped from the size of this skull
 const[cx,cy,cz]=I.skull.c,[rx,ry,rz]=I.skull.r;
 const dome=(o,ho,edge,n=30,m=12,bump)=>surf(n,m,(u,w)=>{const a=u*2*PI,yb=edge(abs(((a+PI)%(2*PI))-PI)),R=ry+ho,pb=yb>=0?Math.acos(min(1,yb/R)):PI/2,L=pb+(yb<0?-yb/R:0),q=w*L,fr=max(0,cos(a));let s,y;if(q<=PI/2){s=sin(q);y=R*cos(q)}else{s=1+.0*q;y=-(q-PI/2)*R}const b=bump?bump(a,w):0;s*=1+b;return[cx+sin(a)*s*(rx+o),cy+y+fr*w*0,cz+cos(a)*s*(rz+o)]});
 const brim=(a0,len,o,yb,drop,curl)=>surf(20,4,(u,w)=>{const a=(u*2-1)*a0,l=len(u)*w,x=sin(a)*(rx+o+l*.55),z=cos(a)*(rz+o+l);return[cx+x,cy+yb(a)-drop*l-curl*x*x*w,cz+z]});
 const capEdge=a=>lerp([0,.8,1.5,PI],[.007,.006,-.002,-.022],a);
 const button=new T.SphereGeometry(.007,8,6);button.translate(cx,cy+ry+.012,cz);
 pool('cap',join([dome(.0095,.0105,capEdge,34,12,(a,w)=>.012*max(0,cos(a))*sin(w*PI)-.004*Math.exp(-(((a*3/PI)%1-.5)**2)*300)),brim(.92,u=>.074*Math.pow(sin(max(.0,min(1,u))*PI),.42),.0095,capEdge,.22,1.6),button]),mat({roughness:.88}),16);
 const hairEdge=a=>lerp([0,.55,1.0,1.42,1.62,2.1,PI],[.036,.032,.012,-.010,.0,-.050,-.066],a);pool('hair',dome(.0055,.0085,hairEdge,40,14,(a,w)=>.022*(1-w*w)*sin(w*9+a*3)*.4+.012*(1-w)),mat({roughness:.95,color:'#15110f'}),16);
 const hatEdge=()=>.020;pool('hat',join([dome(.010,.020,hatEdge,30,10),surf(36,4,(u,w)=>{const a=u*2*PI,l=.058*w;return[cx+sin(a)*(rx+.01+l),cy+.020-.16*l-.012*w*w*(1+.5*cos(a*2)),cz+cos(a)*(rz+.01+l)]})]),mat({roughness:.9}),16);
 const hEdge=a=>lerp([0,.75,1.05,1.75,2.2,PI],[.006,.004,-.074,-.080,-.058,-.052],a);
 pool('helmet',join([dome(.021,.017,hEdge,44,16,(a,w)=>.0),brim(.82,u=>.046*Math.pow(sin(u*PI),.45),.021,hEdge,.28,1.2),surf(3,14,(u,w)=>{const q=lerp([0,1],[1.85,-1.28],w),s=-sin(q);return[cx+(u-.5)*.03,cy+(ry+.0195)*cos(q),cz+(rz+.0235)*s]})]),mat({roughness:.32,metalness:.05}),3);
 const bars=[];for(const[i,y]of[-.030,-.050,-.070,-.091].entries())bars.push(tube([-1.32,-.9,-.45,0,.45,.9,1.32].map(a=>{const f=.024+.02*cos(a)+(i===3?-.006:0);return[cx+sin(a)*(rx+f),cy+y-.004*cos(a),cz+cos(a)*(rz+f+.012)]}),.0024,26));
 for(const a of[-.62,.62])bars.push(tube([-.024,-.05,-.091].map(y=>[cx+sin(a)*(rx+.041),cy+y,cz+cos(a)*(rz+.052)]),.0022,6));pool('grille',join(bars),mat({roughness:.3,metalness:.7}),3);
 // Batting pads round each shin
 for(const[k,s]of[['L',1],['R',-1]]){const a=v(J.ankle),b=v(J.knee);a.x*=s;b.x*=s;const ax=b.clone().sub(a),H=ax.length();ax.normalize();const fz=V(0,0,1).addScaledVector(ax,-ax.z).normalize(),fx=V().crossVectors(ax,fz),top=H+.155;
  const P=(ph,h,r)=>{const o=a.clone().addScaledVector(ax,h).addScaledVector(fx,sin(ph)*r).addScaledVector(fz,cos(ph)*r-.006);return[o.x,o.y,o.z]};
  const front=surf(38,34,(u,w)=>{const ph=(u*2-1)*1.5,h=-.035+w*(top+.035),kn=Math.exp(-(((h-H-.0)/.055)**2)),e=Math.pow(max(0,1-Math.pow(abs(u*2-1),7)),.5),end=Math.pow(max(0,min(1,(1-w)*16)),.5)*min(1,.45+w*14),rib=h<H-.075?.0065*Math.pow(abs(cos(u*PI*7)),.6):h<H+.07?.008*Math.pow(abs(sin((h-H+.075)/.0483*PI)),.6)+.008:.004*abs(cos(u*PI*5));const flare=h<.05?(.05-h)*.42:0;return P(ph,h,.079+.012*kn+flare+(.026*end+rib)*e+(h>H?-.006:0))},(u,w)=>{const h=-.035+w*(top+.035),d=h<H-.075&&abs(cos(u*PI*7))<.22||abs(abs(h-H)-.075)<.006?.62:1;return[d,d,d]});
  const straps=[.07,.23,.36,H+.05].map(h=>surf(16,1,(u,w)=>P(1.35+u*(2*PI-2.7),h+w*.026,.083+(h>H?.004:0)),[.34,.34,.36]));pool('pad'+k,join([front,...straps]),mat({roughness:.72}),4)}
 // Bat: flat face, thick edges and a spine down the back
 const Bw=.054,bat=surf(20,22,(u,w)=>{const y=-.247-w*.565,q=min(1,w*9),wd=Bw*(.42+.58*Math.pow(q,.6))*(w>.93?Math.pow(max(0,1-((w-.93)/.074)**2),.5)*.25+.75:1),sw=.017+.017*Math.exp(-(((w-.68)/.26)**2))-.010*max(0,(w-.86)/.14),a=u*2*PI,x=sin(a),f=cos(a);const X=Math.sign(x)*Math.pow(abs(x),.55)*wd,e=X/wd;return[X,y,f>0?.0085*(1-.35*e*e):-.006-(sw+.004)*Math.pow(1-abs(e)*.82,1.15)]},[1,1,1],(u,w)=>{const a=u*2*PI,x=sin(a),X=Math.sign(x)*Math.pow(abs(x),.55);return cos(a)>0?[.25+X*.24,1-w]:[.75-X*.24,1-w]});
 const toe=surf(12,1,(u,w)=>{const x=(u*2-1)*Bw*.76;return[x,-.812,.008-w*.026]},[.8,.75,.7]);
 const blade=join([bat,toe]),woodT=batSkin({}),wood2=batSkin({});pool('blade',blade,mat({roughness:.48,map:woodT}),3);pool('blade2',blade,mat({roughness:.42,map:wood2}),1);
 const han=surf(12,40,(u,w)=>{const a=u*2*PI,r=.0165+.0011*abs(sin(w*PI*17))+(w<.03?.003:0)+(w>.86?(w-.86)*.03:0);return[sin(a)*r*1.05,.085-w*.35,cos(a)*r]});pool('grip',han,mat({roughness:.85}),4);
 pool('dot',new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({transparent:true,opacity:.75,depthWrite:false}),40,false);
 // The ball: a seam with stitches
 const ballT=document.createElement('canvas');ballT.width=256;ballT.height=128;const bt=new T.CanvasTexture(ballT);bt.colorSpace=T.SRGBColorSpace;const bm=new T.MeshStandardMaterial({map:bt,roughness:.35,emissive:'#fff',emissiveMap:bt,emissiveIntensity:.25});pool('ball',new T.SphereGeometry(1,36,24),bm,2);
 // Four faint shadows for four sets of floodlights, or none when the sun casts a real one
 const s4=cv(256,256,c=>{c.translate(128,128);for(let i=0;i<4;i++){c.save();c.rotate(i*PI/2+.6);const q=c.createLinearGradient(0,0,0,118);q.addColorStop(0,'rgba(0,14,8,.36)');q.addColorStop(1,'rgba(0,14,8,0)');c.fillStyle=q;c.filter='blur(3px)';c.beginPath();c.ellipse(0,54,12,62,0,0,7);c.fill();c.restore()}const q=c.createRadialGradient(0,0,2,0,0,30);q.addColorStop(0,'rgba(0,10,6,.5)');q.addColorStop(1,'rgba(0,10,6,0)');c.fillStyle=q;c.fillRect(-128,-128,256,256)});
 const s1=cv(256,256,c=>{const q=c.createRadialGradient(128,128,2,128,128,34);q.addColorStop(0,'rgba(0,10,6,.6)');q.addColorStop(1,'rgba(0,10,6,0)');c.fillStyle=q;c.fillRect(0,0,256,256)});
 const pl=new T.PlaneGeometry(1,1);pl.rotateX(-PI/2);pool('shade',pl,new T.MeshBasicMaterial({map:s4,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),24,false);

 const M=new T.Matrix4,Q=new T.Quaternion,S=V(),C=new T.Color,X=V(),Y=V(),Z=V(),root=new T.Matrix4;
 const put=(k,m,c)=>{const p=pools[k];if(p.n>=p.i.instanceMatrix.count)return;p.i.setMatrixAt(p.n,m);p.i.setColorAt(p.n++,C.set(c))};
 const ik=(a,t,l1,l2,pole)=>{const d=V().subVectors(t,a);let l=d.length();const e=t.clone();d.normalize();if(l>l1+l2-.003){l=l1+l2-.003;e.copy(a).addScaledVector(d,l)}else if(l<abs(l1-l2)+.06){l=abs(l1-l2)+.06;e.copy(a).addScaledVector(d,l)}const c=(l*l+l1*l1-l2*l2)/(2*l),h=Math.sqrt(max(0,l1*l1-c*c)),p=pole.clone().addScaledVector(d,-pole.dot(d));if(p.lengthSq()<1e-6)p.set(0,-1,0);p.normalize();return[a.clone().addScaledVector(d,c).addScaledVector(p,h),e]};
 const y=a=>V(cos(a),0,-sin(a)),fw=a=>V(sin(a),0,cos(a)),L=sq.L,eye=V();let spin=0;
 return{V,far:28,squad:sq,sun(on){pools.shade.i.material.map=on?s1:s4;this.day=on},
  wood(o,o2){batSkin(o,woodT);batSkin(o2,wood2)},
  leather(c,seam){const x=ballT.getContext('2d');x.fillStyle=c;x.fillRect(0,0,256,128);x.fillStyle=seam;for(const[y,h]of[[61,1.6],[66,1.6]])x.fillRect(0,y,256,h);for(let i=0;i<64;i++){x.fillRect(i*4,55,1.6,4);x.fillRect(i*4,70,1.6,4)}bt.needsUpdate=true},
  begin(cam){for(const k in pools)pools[k].n=0;sq.begin();if(cam){eye.copy(cam.position);this.zoom=cam.fov/40}},
  end(){sq.end();for(const k in pools){const{i,n}=pools[k];i.count=n;i.visible=n>0;if(!n)continue;i.instanceMatrix.needsUpdate=true;if(i.instanceColor)i.instanceColor.needsUpdate=true}},
  ball(p,r,c){M.makeScale(r,r,r).setPosition(p[0],p[1],p[2]);put('dot',M,c)},
  mainBall(p,r,t){Q.setFromEuler(new T.Euler(t*-22,.3,PI/2-.15,'YXZ'));M.compose(v(p),Q,S.setScalar(r));put('ball',M,'#fff')},
  shade(x,z,s,yy=.02){M.makeScale(s,1,s).setPosition(x,yy,z);put('shade',M,'#fff')},
  /** p: hip, lean, yaw, fl, fr, hl, hr, head (yaw), nod, grip (bat direction). Positions are relative to the player's feet. */
  man(x,z,turn,p,k){
   const sz=k.size||1;root.makeRotationY(turn).scale(S.setScalar(sz)).setPosition(x,(p.up||0),z);const H=v(p.hip),ln=v(p.lean),yaw=p.yaw,ly=p.legYaw??p.yaw,f=fw(yaw),hf=fw(ly),lg=y(ly),N=H.clone().add(ln).add(V(0,.556,0)),sp=N.clone().sub(H).normalize();
   const cz2=f.clone().addScaledVector(sp,-f.dot(sp)).normalize(),cx2=V().crossVectors(sp,cz2),P={H,N,spine:sp,yawF:f,legF:hf,headQ:new T.Quaternion().setFromEuler(new T.Euler(p.nod||0,p.head??yaw,p.tilt||0,'YXZ')),s:{}},g=p.grip&&v(p.grip).normalize();
   for(const[n,s,ft,hn]of[['L',1,p.fl,p.hl],['R',-1,p.fr,p.hr]]){
    const Sh=N.clone().addScaledVector(cx2,s*L.shX).addScaledVector(sp,-L.shY).addScaledVector(cz2,L.shZ),t=v(hn);
    // Arms above the head lift the shoulder
    const up=max(0,t.y-Sh.y-.12);Sh.y+=min(.055,up*.12);
    const pole=(p.elbow?v(p.elbow):f.clone().multiplyScalar(-.7).add(V(0,-.7,0))).addScaledVector(cx2,s*.55),ax=cx2.clone().multiplyScalar(-s);
    let[E,e]=ik(Sh,t,L.ua,L.fa+.078,pole),al=e.clone().sub(E).normalize(),W,pm;
    if(g){const o=al.clone().addScaledVector(g,-al.dot(g));if(o.lengthSq()<.02)o.copy(ax).addScaledVector(g,-ax.dot(g));o.normalize();al=al.multiplyScalar(.45).add(o.multiplyScalar(.75)).normalize();pm=s>0?V().crossVectors(al,g):V().crossVectors(g,al);pm.normalize();W=t.clone().addScaledVector(al,-.074).addScaledVector(pm,-.030);[E,W]=ik(Sh,W,L.ua,L.fa,pole)}
    else{W=E.clone().addScaledVector(al,L.fa);pm=(p.palm?v(p.palm):ax).addScaledVector(al,-(p.palm?v(p.palm):ax).dot(al));if(pm.lengthSq()<.03)pm=V(0,-1,0).addScaledVector(al,al.y);pm.normalize()}
    const hj=H.clone().addScaledVector(lg,s*L.hipX),an=v(ft).add(V(0,L.ank,0)),kp=hf.clone().addScaledVector(lg,s*.16),[K,A]=ik(hj,an,L.th,L.sn,kp);
    P.s[n]={S:Sh,E,W,elbowPole:pole,J:hj,K,A,kneePole:kp,palm:pm,along:al,footY:ly+s*(p.splay??.16),footP:min(.95,max(0,ft[1]-.01)*2.4)+(p.toe||0)}}
   const far=!k.near&&eye.distanceTo(S.set(x,1,z))*(this.zoom||1)>this.far,r=sq.add(P,root,k,far);if(!r)return;const o=r.out;
   if(k.pads){put('padL',o[12],k.pads);put('padR',o[21],k.pads)}
   if(k.helmet){put('helmet',o[4],k.helmet);put('grille',o[4],'#aab2ba')}else if(k.cap)put(k.wide?'hat':'cap',o[4],k.cap);else put('hair',o[4],'#fff');
   this.shade(x,z,2.4)},
  /** Bat from the hands h, pointing along d, with its face towards n */
  bat(x,z,turn,h,d,n,mine,g='#d8343f'){root.makeRotationY(turn).setPosition(x,0,z);Y.copy(d).negate().normalize();Z.copy(n).addScaledVector(Y,-n.dot(Y));if(Z.lengthSq()<.01)Z.set(1,0,0);Z.normalize();X.crossVectors(Y,Z).normalize();M.makeBasis(X,Y,Z).setPosition(h).premultiply(root);put(mine?'blade2':'blade',M,'#fff');put('grip',M,g)}}}

/** Paints a bat: willow grain with stickers. o: wood, c1, c2, name, art */
export function batSkin(o,old){const q={wood:'#e6cc98',c1:'#c8323c',c2:'#1b2c3b',name:'FLC',art:'plain',...o};
 const f=(c,w,h)=>{c.clearRect(0,0,w,h);for(const s of[0,1]){const x0=s*w/2,W=w/2;c.save();c.beginPath();c.rect(x0,0,W,h);c.clip();c.translate(x0,0);c.fillStyle=q.wood;c.fillRect(0,0,W,h);
   for(let i=0;i<11;i++){c.strokeStyle=`rgba(110,70,30,${.12+.1*(i%3)})`;c.lineWidth=1.2+i%2;c.beginPath();let x=W*(.06+i*.088);c.moveTo(x,0);for(let k=1;k<9;k++)c.lineTo(x+sin(k*1.3+i)*3,k*h/8);c.stroke()}
   const A=q.art;if(A==='flame'||A==='bolt'){c.fillStyle=q.c1;c.beginPath();c.moveTo(0,h*.05);for(let k=0;k<=8;k++)c.lineTo(W*(k%2?.86:.42),h*(.05+k*.085));c.lineTo(0,h*.8);c.fill();c.fillStyle=q.c2;c.beginPath();c.moveTo(W,h*.12);for(let k=0;k<=8;k++)c.lineTo(W*(k%2?.93:.62),h*(.12+k*.085));c.lineTo(W,h*.86);c.fill()}
   if(A==='full'){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,q.c2);g.addColorStop(.75,q.c1);g.addColorStop(.98,q.wood);c.fillStyle=g;c.fillRect(0,0,W,h);c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=5;for(let i=-3;i<12;i++){c.beginPath();c.moveTo(0,i*70);c.lineTo(W,i*70+110);c.stroke()}}
   if(A==='edge'||A==='plain'){c.fillStyle=q.c1;c.fillRect(0,0,W*.09,h*.8);c.fillRect(W*.91,0,W*.09,h*.8)}
   c.fillStyle=q.c2;c.fillRect(W*.1,h*.07,W*.8,h*.10);c.fillStyle=q.c1;c.fillRect(W*.1,h*.18,W*.8,h*.02);c.save();c.translate(W/2,h*.40);c.rotate(PI/2);c.textAlign='center';c.textBaseline='middle';c.font=`900 ${W*.62}px Saira, sans-serif`;c.lineWidth=14;c.strokeStyle=q.c2;c.strokeText(q.name,0,0,h*.40);c.fillStyle=A==='full'?'#fff':q.c1;c.fillText(q.name,0,0,h*.40);c.restore();
   if(s===0){c.fillStyle='rgba(150,60,50,.10)';c.beginPath();c.ellipse(W/2,h*.70,W*.3,h*.09,0,0,7);c.fill()}c.restore()}};
 if(!old)return cv(512,1024,f);f(old.image.getContext('2d'),512,1024);old.needsUpdate=true;return old}
