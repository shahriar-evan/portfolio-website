// Stadium, crowd, lights and the player rig
import * as T from './three.module.min.js';
import{CZ,ROPE}from'./engine.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0);
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const merge=gs=>{gs=gs.map(g=>g.index?g.toNonIndexed():g);const o=new T.BufferGeometry;for(const k of['position','normal']){const a=new Float32Array(gs.reduce((n,g)=>n+g.attributes[k].array.length,0));let i=0;for(const g of gs){a.set(g.attributes[k].array,i);i+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(a,3))}return o};
const lathe=(p,n=14)=>new T.LatheGeometry(p.map(a=>new T.Vector2(a[0],a[1])),n);

export function stadium(scene){
 scene.background=new T.Color('#050d18');scene.fog=new T.Fog('#0b1c2b',120,330);
 const hemi=new T.HemisphereLight('#cfe4ff','#2f5a2c',1.5),dls=[],glows=[];scene.add(hemi);
 for(const[x,y,z,i]of[[40,55,40,1.5],[-45,50,-50,1.1],[20,40,-70,.6]]){const l=new T.DirectionalLight('#fff3dc',i);l.position.set(x,y,z);scene.add(l);dls.push(l)}
 // Sky
 const sky=new T.Mesh(new T.SphereGeometry(300,24,14),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color},b:{value:new T.Color}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 a,b;void main(){float h=clamp(p.y*1.6,0.,1.);gl_FragColor=vec4(mix(a,b,pow(h,.55)),1.);}'}));scene.add(sky);
 // Outfield: mown in rings and lanes, like a real ground
 const S=1024,gt=cv(S,S,(c)=>{c.fillStyle='#3f7f3a';c.fillRect(0,0,S,S);const u=S/152;
  for(let i=0;i<20;i++){c.fillStyle=i%2?'rgba(18,58,26,.3)':'rgba(150,190,100,.12)';c.fillRect(0,i*S/20,S,S/20)}
  for(let i=0;i<20;i++){c.fillStyle=i%2?'rgba(18,58,26,.13)':'rgba(150,190,100,.05)';c.fillRect(i*S/20,0,S/20,S)}
  for(let i=0;i<26000;i++){c.fillStyle=Math.random()<.5?'rgba(10,50,14,.16)':'rgba(190,230,120,.1)';c.fillRect(Math.random()*S,Math.random()*S,1.4,2.4)}
  c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;c.setLineDash([5,7]);c.beginPath();c.arc(S/2,S/2+10*0*u,27.4*u,0,7);c.stroke()});
 const g=new T.Mesh(new T.CircleGeometry(76,72),new T.MeshLambertMaterial({map:gt}));g.rotation.x=-Math.PI/2;g.position.z=CZ;scene.add(g);
 // Pitch
 const pt=cv(256,1024,(c,w,h)=>{const r=c.createLinearGradient(0,0,w,0);r.addColorStop(0,'rgba(196,170,112,0)');r.addColorStop(.09,'#c9b27c');r.addColorStop(.5,'#d8c391');r.addColorStop(.91,'#c9b27c');r.addColorStop(1,'rgba(196,170,112,0)');c.fillStyle=r;c.fillRect(0,0,w,h);
  for(let i=0;i<5200;i++){c.fillStyle=['rgba(120,92,48,.13)','rgba(255,244,205,.16)','rgba(96,120,54,.12)'][i%3];c.fillRect(20+Math.random()*(w-40),Math.random()*h,1+Math.random()*2,2+Math.random()*9)}
  for(const y of[.17,.8]){const q=c.createRadialGradient(w*.5,h*y,4,w*.5,h*y,58);q.addColorStop(0,'rgba(118,84,42,.42)');q.addColorStop(1,'rgba(118,84,42,0)');c.fillStyle=q;c.fillRect(0,0,w,h)}
  c.strokeStyle='#fffdf4';c.lineWidth=4;const m=h/24.12,px=w/3.6,Z=z=>(z+22.12)*m,X=x=>w/2+x*px;
  const ln=(a,b,e,f)=>{c.beginPath();c.moveTo(a,b);c.lineTo(e,f);c.stroke()};
  for(const[s,p]of[[1.22,0],[-20.12,-18.9]]){ln(X(-1.32),Z(s),X(1.32),Z(s));ln(X(-1.75),Z(p),X(1.75),Z(p));const o=s>0?1.9:-22;for(const x of[-1.32,1.32])ln(X(x),Z(p),X(x),Z(o))}});
 const p=new T.Mesh(new T.PlaneGeometry(3.6,24.12),new T.MeshLambertMaterial({map:pt,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));p.rotation.x=-Math.PI/2;p.position.set(0,.008,-10.06);p.renderOrder=1;scene.add(p);
 // Rough and cracks that show as a Test pitch wears
 const wt=cv(256,1024,(c,w,h)=>{for(const[y,x]of[[.13,.62],[.16,.4],[.24,.6],[.76,.4],[.8,.62],[.86,.42]]){for(let i=0;i<260;i++){c.fillStyle=i%2?'rgba(92,62,30,.3)':'rgba(70,46,22,.22)';const a=Math.random()*6.3,q=Math.random()**.6*30;c.fillRect(w*x+Math.cos(a)*q,h*y+Math.sin(a)*q*1.6,2+Math.random()*4,2+Math.random()*6)}}c.strokeStyle='rgba(70,48,24,.55)';for(let i=0;i<26;i++){let x=40+Math.random()*(w-80),y=80+Math.random()*(h-160);c.lineWidth=.8+Math.random();c.beginPath();c.moveTo(x,y);for(let k=0;k<7;k++)c.lineTo(x+=(Math.random()-.5)*26,y+=Math.random()*20);c.stroke()}});
 const wp=new T.Mesh(p.geometry,new T.MeshBasicMaterial({map:wt,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));wp.rotation.x=-Math.PI/2;wp.position.set(0,.012,-10.06);wp.renderOrder=2;scene.add(wp);
 // Rope and LED boards
 const rope=new T.Mesh(new T.TorusGeometry(ROPE,.13,6,120),new T.MeshLambertMaterial({color:'#fff8e8'}));rope.rotation.x=Math.PI/2;rope.position.set(0,.1,CZ);scene.add(rope);
 const led=(txt,bg,fg)=>{const mc=document.createElement('canvas').getContext('2d');mc.font='900 46px Saira';const TW=Math.ceil(txt.reduce((n,s)=>n+mc.measureText(s).width+70,0));const t=cv(TW,64,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font='900 46px Saira';c.textBaseline='middle';let x=35;for(const s of txt){c.fillText(s,x,35);x+=c.measureText(s).width+70}});t.wrapS=T.RepeatWrapping;t.repeat.set(Math.round(28*1024/TW/2.2),1);return t};
 const b1=led(['FLOODLIGHT CRICKET','PLAY IT STRAIGHT'],'#0c2f45','#ffd166'),b2=led(['SIX','FOUR','HOWZAT','CATCH IT'],'#8f1d2c','#fff4e0');
 const ring=(r,h,y,map,k=1)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,96,1,true),new T.MeshBasicMaterial({map,side:T.BackSide,fog:false}));m.scale.x=-1;m.position.set(0,y,CZ);m.material.side=T.FrontSide;m.material.side=T.DoubleSide;scene.add(m);return m};
 ring(71,1,.55,b1);ring(88,1.3,10.6,b2);
 // Two tiers and a roof
 const st=new T.MeshLambertMaterial({color:'#1b2c3b',side:T.DoubleSide});
 const tier=(r0,y0,r1,y1,n)=>{const q=[];for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;q.push([r0+(r1-r0)*a,y0+(y1-y0)*a],[r0+(r1-r0)*a,y0+(y1-y0)*b])}q.push([r1,y1]);const m=new T.Mesh(lathe(q,96),st);m.position.z=CZ;scene.add(m)};
 tier(75,1.2,88,9.6,10);tier(88,11.4,106,25,12);
 const wall=new T.Mesh(lathe([[75,0],[75,1.2]],96),st);wall.position.z=CZ;scene.add(wall);
 const roof=new T.Mesh(lathe([[94,33],[110,30],[110,25]],96),new T.MeshLambertMaterial({color:'#3a4b5a',emissive:'#0a131b',side:T.DoubleSide}));roof.position.z=CZ;scene.add(roof);
 // Crowd: one shader draws every person as a head and shoulders
 const pos=[],col=[],ph=[],dim=[],pal=['#e4572e','#ffd166','#f2efe6','#1b9e6b','#2a7fba','#c9304a','#7a8b99','#f29e4c','#0f6e4f'].map(c=>new T.Color(c));
 const seat=(r0,y0,r1,y1,rows)=>{for(let i=0;i<rows;i++){const a=(i+.55)/rows,r=r0+(r1-r0)*a,y=y0+(y1-y0)*(i+1)/rows+.75,n=Math.floor(r*2*Math.PI/1.15);for(let k=0;k<n;k++){const t=k/n*6.2832,s=Math.abs(Math.atan2(Math.sin(t+Math.PI),Math.cos(t+Math.PI)));if(Math.random()<.1||s<.075&&y<11)continue;pos.push(Math.sin(t)*r,y+Math.random()*.1,Math.cos(t)*r+CZ);const c=pal[Math.floor(Math.random()*pal.length)];const d=.45+Math.random()*.4;dim.push(d);col.push(c.r*d,c.g*d,c.b*d);ph.push(Math.random())}}};
 seat(75,1.2,88,9.6,10);seat(88,11.4,106,25,12);
 const cg=new T.BufferGeometry;cg.setAttribute('position',new T.Float32BufferAttribute(pos,3));cg.setAttribute('color',new T.Float32BufferAttribute(col,3));cg.setAttribute('ph',new T.Float32BufferAttribute(ph,1));
 const cm=new T.ShaderMaterial({uniforms:{gain:{value:1},t:{value:0},joy:{value:0},px:{value:600}},vertexShader:'attribute vec3 color;attribute float ph;uniform float t,joy,px;varying vec3 c;varying float j;void main(){c=color;vec3 p=position;j=joy*step(ph,.35+joy*.6);p.y+=abs(sin(t*(5.+ph*4.)+ph*30.))*.75*j+sin(t*1.3+ph*40.)*.04;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=px*1.5/-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float gain;varying vec3 c;varying float j;void main(){vec2 p=gl_PointCoord*2.-1.;float h=length((p-vec2(0.,-.38))/vec2(.3,.34));vec2 q=(p-vec2(0.,.62))/vec2(.62,.62);float b=length(q);float a=(abs(abs(p.x)-.52)<.1&&p.y<.2&&p.y>-.8)?1.-step(j,.2):1.;if(h>1.&&b>1.&&(j<.2||a<.5||abs(abs(p.x)-.52)>.1||p.y>.2||p.y<-.8))discard;vec3 k=h<1.?vec3(.42,.27,.19)*(.7+c.r):c;gl_FragColor=vec4(k*gain,1.);\n#include <colorspace_fragment>\n}'});
 scene.add(new T.Points(cg,cm));
 // Sight screen and the big screen
 const ss=new T.Mesh(new T.PlaneGeometry(12,7),new T.MeshBasicMaterial({color:'#0a1016',fog:false}));ss.position.set(0,3.9,CZ-73);scene.add(ss);
 const bc=document.createElement('canvas');bc.width=768;bc.height=288;const bt=new T.CanvasTexture(bc);bt.colorSpace=T.SRGBColorSpace;
 const bs=new T.Mesh(new T.PlaneGeometry(32,12),new T.MeshBasicMaterial({map:bt,fog:false}));bs.position.set(0,21,CZ-89);scene.add(bs);
 const bf=new T.Mesh(new T.BoxGeometry(33.4,13.4,1),st);bf.position.set(0,21,CZ-89.7);scene.add(bf);
 // Floodlight towers
 const lt=cv(128,96,(c,w,h)=>{c.fillStyle='#2b3640';c.fillRect(0,0,w,h);for(let i=0;i<6;i++)for(let j=0;j<4;j++){const q=c.createRadialGradient(i*21+11,j*24+12,1,i*21+11,j*24+12,11);q.addColorStop(0,'#fff');q.addColorStop(.6,'#fff6dd');q.addColorStop(1,'#8c8a78');c.fillStyle=q;c.beginPath();c.arc(i*21+11,j*24+12,9,0,7);c.fill()}});
 const gl=cv(256,256,(c)=>{const q=c.createRadialGradient(128,128,4,128,128,128);q.addColorStop(0,'rgba(255,250,232,.95)');q.addColorStop(.14,'rgba(255,240,205,.42)');q.addColorStop(.45,'rgba(180,205,235,.1)');q.addColorStop(1,'rgba(120,160,220,0)');c.fillStyle=q;c.fillRect(0,0,256,256)});
 for(const a of[.62,1.57,2.62,-.62,-1.57,-2.62]){const x=Math.sin(a)*114,z=Math.cos(a)*114+CZ,pole=new T.Mesh(new T.CylinderGeometry(.7,1.3,52,8),st);pole.position.set(x,26,z);scene.add(pole);
  const pn=new T.Mesh(new T.PlaneGeometry(15,11),new T.MeshBasicMaterial({map:lt,fog:false,side:T.DoubleSide}));pn.position.set(x*.985,56,(z-CZ)*.985+CZ);pn.lookAt(0,0,CZ);scene.add(pn);
  const s=new T.Sprite(new T.SpriteMaterial({map:gl,blending:T.AdditiveBlending,depthWrite:false,fog:false}));s.scale.setScalar(62);s.position.set(x*.96,56,(z-CZ)*.96+CZ);scene.add(s);glows.push(s)}
 const LOOK={
  night:{a:[.05,.13,.2],b:[.006,.015,.045],fog:'#0b1c2b',near:120,h:['#cfe4ff','#2f5a2c',1.5],l:['#fff3dc',1.5,1.1,.6],st:'#1b2c3b',gain:1,glow:1,ss:'#0a1016'},
  dusk:{a:[.98,.42,.2],b:[.1,.09,.28],fog:'#5a3a46',near:150,h:['#ffd9c4','#3a5a30',1.45],l:['#ffd0a0',1.7,.9,.7],st:'#2a2f42',gain:1.08,glow:.62,ss:'#0a1016'},
  day:{a:[.62,.8,.93],b:[.1,.33,.68],fog:'#a9cbe0',near:190,h:['#eef6ff','#5f8a48',1.75],l:['#fff6e2',2.3,.5,.3],st:'#6d8496',gain:1.45,glow:0,ss:'#f4f4ee'}};
 const paint=(t1,t2)=>{const a=cg.attributes.color,q=t1.concat(t2).map(c=>new T.Color(c));for(let i=0;i<dim.length;i++){const c=Math.random()<.62?q[Math.random()*q.length|0]:pal[Math.random()*pal.length|0],d=dim[i];a.setXYZ(i,c.r*d+.02,c.g*d+.02,c.b*d+.02)}a.needsUpdate=true};
 const look=k=>{const o=LOOK[k];sky.material.uniforms.a.value.setRGB(...o.a);sky.material.uniforms.b.value.setRGB(...o.b);scene.fog.color.set(o.fog);scene.fog.near=o.near;scene.fog.far=o.near+230;hemi.color.set(o.h[0]);hemi.groundColor.set(o.h[1]);hemi.intensity=o.h[2];dls.forEach((l,i)=>{l.color.set(o.l[0]);l.intensity=o.l[i+1]});st.color.set(o.st);cm.uniforms.gain.value=o.gain;glows.forEach(s=>{s.visible=o.glow>0;s.material.opacity=o.glow});ss.material.color.set(o.ss)};look('night');
 return{look,paint,wear(v){wp.material.opacity=v*.95;wp.visible=v>.01},tick(t,joy){b1.offset.x=-t*.012;b2.offset.x=t*.012;cm.uniforms.t.value=t;cm.uniforms.joy.value=joy},px(h,f){cm.uniforms.px.value=h/2/Math.tan(f*Math.PI/360)},
  screen(a,b,c,k='#ffd166'){const x=bc.getContext('2d');x.fillStyle='#07151f';x.fillRect(0,0,768,288);x.fillStyle=k;x.fillRect(0,0,768,12);x.textAlign='center';x.fillStyle='#fff';x.font='900 150px Saira';x.fillText(a,384,158);x.font='800 50px Saira';x.fillStyle=k;x.fillText(b,384,222);x.fillStyle='#b8cad6';x.font='600 36px Saira';x.fillText(c,384,268);bt.needsUpdate=true}}}

// ---------- Player rig: every body part of every player is one instanced mesh ----------
export function rig(scene){
 const mat=(o={})=>new T.MeshStandardMaterial({roughness:.78,metalness:0,...o}),pools={};
 const pool=(k,g,m,n)=>{const i=new T.InstancedMesh(g,m,n);i.frustumCulled=false;i.setColorAt(0,new T.Color(1,1,1));scene.add(i);pools[k]={i,n:0}};
 const limb=lathe([[0,-.05],[.62,-.035],[.95,.03],[1,.2],[.9,.6],[.8,.95],[.5,1.03],[0,1.05]],10);
 pool('limb',limb,mat(),260);
 pool('torso',lathe([[0,-.06],[.7,-.05],[.86,.03],[.83,.2],[.86,.42],[1,.7],[.98,.86],[.72,.98],[.34,1.05],[0,1.06]],16),mat(),20);
 pool('yoke',lathe([[1.02,.74],[1.01,.87],[.75,.995],[.36,1.07],[0,1.08]],16),mat(),20);
 const hd=new T.SphereGeometry(.108,16,12);hd.scale(.92,1.14,1);pool('head',hd,mat(),20);
 const cap=new T.SphereGeometry(.121,16,8,0,6.3,0,1.45),br=new T.CylinderGeometry(.1,.1,.014,14,1,false,-1.35,2.7);br.scale(1,1,1.35);br.translate(0,.022,.085);cap.translate(0,.02,0);pool('cap',merge([cap,br]),mat(),20);
 const hs=new T.SphereGeometry(.131,18,12,0,6.3,0,1.95);hs.translate(0,-.005,-.006);const pk=br.clone();pk.scale(1.2,1.4,1.12);const bars=[];for(let i=0;i<4;i++){const b=new T.TorusGeometry(.128,.0055,5,16,2.5);b.rotateZ(Math.PI/2-1.25);b.rotateX(Math.PI/2);b.translate(0,-.03-i*.027,.018);bars.push(b)}pool('helmet',merge([hs,pk,...bars]),mat({roughness:.4}),6);
 const sh=new T.SphereGeometry(1,10,7);sh.scale(.052,.05,.145);sh.translate(0,.045,.045);pool('shoe',sh,mat(),40);
 pool('ball8',new T.SphereGeometry(1,10,8),mat(),60);
 const bl=new T.BoxGeometry(.108,.56,.03),rd=new T.CylinderGeometry(.03,.034,.56,4,1);rd.scale(1.5,1,.7);rd.translate(0,0,-.018);const bd=merge([bl,rd]);bd.translate(0,-.53,0);pool('blade',bd,mat({roughness:.5}),4);const h=new T.CylinderGeometry(.0165,.0165,.34,8);h.translate(0,-.1,0);pool('grip',h,mat(),4);
 // Four faint shadows, one for each side of the floodlit ground
 const s4=cv(256,256,(c)=>{c.translate(128,128);for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2+.6);const q=c.createLinearGradient(0,0,0,118);q.addColorStop(0,'rgba(0,14,8,.42)');q.addColorStop(1,'rgba(0,14,8,0)');c.fillStyle=q;c.filter='blur(3px)';c.beginPath();c.ellipse(0,54,13,62,0,0,7);c.fill();c.restore()}const q=c.createRadialGradient(0,0,2,0,0,30);q.addColorStop(0,'rgba(0,10,6,.5)');q.addColorStop(1,'rgba(0,10,6,0)');c.fillStyle=q;c.fillRect(-128,-128,256,256)});
 const pl=new T.PlaneGeometry(1,1);pl.rotateX(-Math.PI/2);pool('shade',pl,new T.MeshBasicMaterial({map:s4,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),24);
 const M=new T.Matrix4,Q=new T.Quaternion,S=V(),C=new T.Color,X=V(),Y=V(),Z=V(),root=new T.Matrix4;
 const put=(k,m,c)=>{const p=pools[k];p.i.setMatrixAt(p.n,m);p.i.setColorAt(p.n++,C.set(c))};
 const at=(k,p,q,s,c)=>{M.compose(p,q,typeof s==='number'?S.setScalar(s):S.copy(s)).premultiply(root);put(k,M,c)};
 const seg=(k,a,b,rx,rz,c,f)=>{Y.subVectors(b,a);const l=Y.length()||.001;Y.divideScalar(l);Z.copy(f||V(0,0,1)).addScaledVector(Y,-Z.dot(Y));if(Z.lengthSq()<.01)Z.set(1,0,0).addScaledVector(Y,-Y.x);Z.normalize();X.crossVectors(Y,Z);M.makeBasis(X.multiplyScalar(rx),Y.multiplyScalar(l),Z.multiplyScalar(rz)).setPosition(a).premultiply(root);put(k,M,c)};
 const ik=(a,t,l1,l2,pole)=>{const d=V().subVectors(t,a);let l=d.length();const e=t.clone();if(l>l1+l2-.004){l=l1+l2-.004;e.copy(a).addScaledVector(d.normalize(),l)}else d.normalize();const c=(l*l+l1*l1-l2*l2)/(2*l),h=Math.sqrt(Math.max(0,l1*l1-c*c)),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return[a.clone().addScaledVector(d,c).addScaledVector(p,h),e]};
 const y=a=>V(Math.cos(a),0,-Math.sin(a)),fw=a=>V(Math.sin(a),0,Math.cos(a)),v=a=>V(a[0],a[1],a[2]);
 const s1=cv(256,256,(c)=>{c.translate(128,128);c.rotate(2.5);const q=c.createLinearGradient(0,0,0,122);q.addColorStop(0,'rgba(0,14,8,.62)');q.addColorStop(.7,'rgba(0,14,8,.42)');q.addColorStop(1,'rgba(0,14,8,0)');c.fillStyle=q;c.filter='blur(2px)';c.beginPath();c.ellipse(0,52,14,64,0,0,7);c.fill()});
 return{V,sun(v){pools.shade.i.material.map=v?s1:s4},
  begin(){for(const k in pools)pools[k].n=0},
  end(){for(const k in pools){const{i,n}=pools[k];i.count=n;i.instanceMatrix.needsUpdate=true;if(i.instanceColor)i.instanceColor.needsUpdate=true}},
  ball(p,r,c){root.identity();at('ball8',v(p),Q.identity(),r,c)},
  shade(x,z,s,yy=.02){root.identity();at('shade',V(x,yy,z),Q.identity(),s,'#fff')},
  /** p: hip, lean, yaw, fl, fr, hl, hr, head (yaw), nod. Positions are relative to the player's feet. */
  man(x,z,turn,p,k){
   root.makeRotationY(turn).setPosition(x,p.up||0,z);const H=v(p.hip),L=v(p.lean),N=H.clone().add(L).add(V(0,.5,0)),ax=y(p.yaw),f=fw(p.yaw),hf=fw(p.legYaw??p.yaw);
   const sl=N.clone().addScaledVector(ax,.185).add(V(0,-.055,0)),sr=N.clone().addScaledVector(ax,-.185).add(V(0,-.055,0));
   seg('torso',H.clone().add(V(0,-.06,0)),N,.198,.128,k.shirt,f);seg('yoke',H.clone().add(V(0,-.06,0)),N,.2,.131,k.yoke,f);
   const lg=y(p.legYaw??p.yaw);
   for(const[s,ft]of[[1,p.fl],[-1,p.fr]]){const hp=H.clone().addScaledVector(lg,s*.09).add(V(0,-.03,0)),an=v(ft).add(V(0,.085,0)),pole=hf.clone().addScaledVector(lg,s*.12),[kn,e]=ik(hp,an,.415,.415,pole);
    seg('limb',hp,kn,.088,.092,k.trouser);seg('limb',kn,e,.064,.068,k.trouser);
    if(k.pads){const o=hf.clone().multiplyScalar(.032);seg('limb',e.clone().add(o),kn.clone().lerp(hp,.2).add(o),.094,.07,k.pads,hf)}
    Q.setFromAxisAngle(UP,p.legYaw??p.yaw);at('shoe',v(ft).add(V(0,ft[1]>.05?.02:0,0)),Q,1,k.shoe||'#f4f4ee')}
   for(const[s,sh,hn]of[[1,sl,p.hl],[-1,sr,p.hr]]){const pole=(p.elbow?v(p.elbow):f.clone().multiplyScalar(-.7).add(V(0,-.7,0))).addScaledVector(ax,s*.55),[el,e]=ik(sh,v(hn),.285,.27,pole);
    seg('limb',sh,el,.06,.062,k.shirt);const cut=el.clone().lerp(e,.12);seg('limb',cut,e,.041,.042,k.sleeve||k.skin);at('ball8',e,Q.identity(),k.glove?.062:.046,k.glove||k.skin)}
   const hy=p.head??p.yaw,hc=N.clone().add(V(0,.165,0)).addScaledVector(L,.22);seg('limb',N.clone().add(V(0,-.02,0)),hc,.05,.05,k.skin);
   Q.setFromEuler(new T.Euler(p.nod||0,hy,0,'YXZ'));at('head',hc,Q,1,k.skin);at(k.helmet?'helmet':'cap',hc.clone().add(V(0,.022,0)),Q,1,k.helmet||k.cap);
   this.shade(x,z,2.5)},
  /** Bat from the hands h, pointing along d, with its face towards n */
  bat(x,z,turn,h,d,n,c='#e9cf9b',g='#d8343f'){root.makeRotationY(turn).setPosition(x,0,z);Y.copy(d).negate().normalize();Z.copy(n).addScaledVector(Y,-n.dot(Y));if(Z.lengthSq()<.01)Z.set(1,0,0);Z.normalize();X.crossVectors(Y,Z).normalize();M.makeBasis(X,Y,Z).setPosition(h).premultiply(root);put('blade',M,c);put('grip',M,g)}}}
