// The cricketer: one skinned body drawn once for everybody on the field.
// Bones come from the joint positions of a pose, so any pose in game.js works on any body.
import * as T from './three.module.min.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0),A=a=>V(a[0],a[1],a[2]);
const TX=80,MAX=16,NB=23,B0=69;
const DECL=`
in ivec4 bi;in vec4 bw;in vec3 m1,m2;in vec2 ex;uniform highp sampler2D bones;uniform vec3 wrist,along;uniform float bigHands;
out vec3 vR,vRn,vT,vB;out vec2 vE;flat out int vI;out float vHand;
mat4 skin;vec4 bt(int b,int k){return texelFetch(bones,ivec2(b*3+k,gl_InstanceID),0);}
mat4 bm(int b){vec4 a=bt(b,0),c=bt(b,1),d=bt(b,2);return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.);}
vec4 pr(int k){return texelFetch(bones,ivec2(${B0}+k,gl_InstanceID),0);}`;
const BEGIN=`skin=bm(bi.x)*bw.x;if(bw.y>0.)skin+=bm(bi.y)*bw.y;if(bw.z>0.)skin+=bm(bi.z)*bw.z;if(bw.w>0.)skin+=bm(bi.w)*bw.w;
vec4 p1=pr(1),p2=pr(2),p3=pr(3),p5=pr(5);vI=gl_InstanceID;vE=ex;vR=position;vRn=normal;
vec3 rest=position+m1*p2.w+m2*p3.w;float along1=dot(vec3(abs(rest.x),rest.yz)-wrist,along);vHand=ex.x<.5&&abs(rest.x)>.4?along1:-1.;
rest+=normal*step(-.03,vHand)*p1.z*(.0065+.0055*smoothstep(-.03,.03,along1))*bigHands;
if(ex.x>1.5&&ex.x<3.5)rest+=normal*p5.x;`;
export class Squad{
 constructor(scene,buf,info,texs){this.info=info;this.j={};for(const k in info.joints)this.j[k]=A(info.joints[k]);
  this.data=new Float32Array(TX*MAX*4);const mk=()=>{const t=new T.DataTexture(new Float32Array(TX*MAX*4),TX,MAX,T.RGBAFormat,T.FloatType);t.needsUpdate=true;return t};
  this.kit=document.createElement('canvas');this.kit.width=this.kit.height=2048;this.kt=new T.CanvasTexture(this.kit);this.kt.colorSpace=T.SRGBColorSpace;this.kt.anisotropy=4;
  this.nam=document.createElement('canvas');this.nam.width=this.nam.height=1024;this.nt=new T.CanvasTexture(this.nam);this.nt.anisotropy=4;
  this.lod=info.lod.map(o=>{const g=new T.InstancedBufferGeometry,f=(C,k,n)=>new C(buf,o[k],o.n*n),pos=f(Int16Array,'pos',3),P=new Float32Array(pos.length);for(let i=0;i<P.length;i++)P[i]=pos[i]/32767*2;
   g.setAttribute('position',new T.BufferAttribute(P,3));const nr=f(Int8Array,'nor',3),q=(s,k)=>{const r=new Float32Array(s.length);for(let i=0;i<r.length;i++)r[i]=s[i]/127*k;return r};
   g.setAttribute('normal',new T.BufferAttribute(q(nr,1),3));g.setAttribute('m1',new T.BufferAttribute(q(f(Int8Array,'m1',3),.05),3));g.setAttribute('m2',new T.BufferAttribute(q(f(Int8Array,'m2',3),.05),3));
   const bi=new T.BufferAttribute(new Int32Array(f(Uint8Array,'bi',4)),4);bi.gpuType=T.IntType;g.setAttribute('bi',bi);g.setAttribute('bw',new T.BufferAttribute(new Uint8Array(f(Uint8Array,'bw',4)),4,true));
   const e=f(Uint8Array,'ex',2),E=new Float32Array(e.length);for(let i=0;i<o.n;i++){E[i*2]=e[i*2]/20;E[i*2+1]=e[i*2+1]/255}g.setAttribute('ex',new T.BufferAttribute(E,2));
   g.setIndex(new T.BufferAttribute(new Uint16Array(buf,o.ix,o.t*3),1));g.instanceCount=0;
   const tex=mk(),un={bones:{value:tex},wrist:{value:this.j.wrist},along:{value:this.j.handAlong},bigHands:{value:1},headT:{value:texs.head},clothT:{value:texs.cloth},kitT:{value:this.kt},namT:{value:this.nt},eyeC:{value:new T.Vector4(...info.eye)},rim:{value:new T.Color('#9fc0ff')},rimK:{value:.35},fine:{value:o===info.lod[0]?1:0}};
   const m=new T.MeshStandardMaterial({roughness:.8,side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,un);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+DECL)
     .replace('#include <beginnormal_vertex>',BEGIN+'\nvec3 objectNormal=mat3(skin)*normal;vT=normalMatrix*(mat3(skin)*vec3(1.,0.,0.));vB=normalMatrix*(mat3(skin)*vec3(0.,1.,0.));')
     .replace('#include <begin_vertex>','vec3 transformed=(skin*vec4(rest,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+FRAG).replace('#include <map_fragment>',COLOR)
     .replace('#include <normal_fragment_maps>','if(bump!=vec2(0.)){normal=normalize(normal-(vT*bump.x+vB*bump.y)*faceDirection);}')
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=rough;')
     .replace('#include <opaque_fragment>','float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);if(gl_FrontFacing)outgoingLight+=rim*fr*rimK*(.25+diffuseColor.rgb)*shade;\n#include <opaque_fragment>')};
   const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.castShadow=true;scene.add(mesh);
   const dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});dm.onBeforeCompile=s=>{Object.assign(s.uniforms,un);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+DECL).replace('#include <begin_vertex>',BEGIN+'vec3 transformed=(skin*vec4(rest,1.)).xyz;')};mesh.customDepthMaterial=dm;
   return{g,tex,mesh,un,n:0}});
  this.setupRest()}
 /** Resting frames of every bone: the same recipe is used on the posed joints */
 setupRest(){const j=this.j,m=s=>v=>V(v.x*s,v.y,v.z),r={hip:j.hip,neck:V(0,j.neck.y,j.neck.z)};this.R=[];
  this.L={ua:j.shoulder.distanceTo(j.elbow),fa:j.elbow.distanceTo(j.wrist),th:j.hipJ.distanceTo(j.knee),sn:j.knee.distanceTo(j.ankle),ank:j.ankle.y,hipX:j.hipJ.x,shX:j.shoulder.x,shY:j.neck.y-j.shoulder.y,shZ:j.shoulder.z-j.neck.z,sp:j.neck.y-j.hip.y};
  const P={H:j.hip,N:r.neck,HD:V(0,j.head.y,j.head.z),spine:UP,yawF:V(0,0,1),legF:V(0,0,1),headQ:new T.Quaternion,mid:V(0,j.spine.y,j.spine.z),s:{}};
  for(const[k,s]of[['L',1],['R',-1]]){const f=m(s);P.s[k]={S:f(j.shoulder),E:f(j.elbow),W:f(j.wrist),K:f(j.knee),J:f(j.hipJ),A:f(j.ankle),elbowPole:V(0,0,-1),kneePole:V(0,0,1),palm:f(j.palm),along:f(j.handAlong),footY:0,footP:0}}
  this.midOff=P.mid;this.rest=this.frames(P);this.inv=this.rest.map(f=>({q:f.q.clone().invert(),o:f.o.clone()}))}
 frames(P){const o=[],Q=(y,z)=>{const Y=y.clone().normalize(),Z=z.clone().addScaledVector(Y,-z.dot(Y));if(Z.lengthSq()<1e-6)Z.set(1,0,0).addScaledVector(Y,-Y.x);Z.normalize();const X=V().crossVectors(Y,Z);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z))},mix=(a,b,k=.5)=>a.clone().slerp(b,k);
  const pq=Q(UP.clone().multiplyScalar(.6).addScaledVector(P.spine.clone().normalize(),.4),P.legF),cq=Q(P.spine,P.yawF),nq=mix(cq,P.headQ);
  o[0]={q:pq,o:P.H};o[2]={q:cq,o:P.N};let md=P.mid;if(!md){const a=this.midOff.clone().sub(this.j.hip).applyQuaternion(pq).add(P.H),b=this.midOff.clone().sub(V(0,this.j.neck.y,this.j.neck.z)).applyQuaternion(cq).add(P.N);md=a.lerp(b,.5)}o[1]={q:mix(pq,cq),o:md};o[3]={q:nq,o:P.N};
  o[4]={q:P.headQ,o:P.HD||V(0,this.j.head.y-this.j.neck.y,this.j.head.z-this.j.neck.z).applyQuaternion(nq).add(P.N)};
  let b=5;for(const k of['L','R']){const s=P.s[k],sg=k==='L'?1:-1;
   const u=s.E.clone().sub(s.S),f=s.W.clone().sub(s.E),bend=V().crossVectors(u.clone().normalize(),f.clone().normalize());const uz=s.elbowPole.clone().multiplyScalar(-1);let hz=uz;if(bend.length()>.12)hz=V().crossVectors(bend,u);
   const uq=Q(u,hz),fz=bend.length()>.12?V().crossVectors(bend,f):uz,fq=Q(f,fz),ac=sg>0?V().crossVectors(s.palm,s.along):V().crossVectors(s.along,s.palm),hq=Q(s.along,ac);
   o[b++]={q:mix(cq,uq),o:s.S};o[b++]={q:uq,o:s.S};o[b++]={q:fq,o:s.E};
   // Half of the wrist turn happens along the forearm
   const tw=this.rest?fq.clone().multiply(new T.Quaternion().slerp(twist(fq.clone().invert().multiply(hq).multiply(this.rest[b+1].q.clone().invert().multiply(this.rest[b-1].q))),.55)):fq.clone();
   o[b++]={q:tw,o:s.W};o[b++]={q:hq,o:s.W};
   const t=s.K.clone().sub(s.J),n=s.A.clone().sub(s.K),tq=Q(t,s.kneePole),nq2=Q(n,s.kneePole);o[b++]={q:mix(pq,tq),o:s.J};o[b++]={q:tq,o:s.J};o[b++]={q:nq2,o:s.K};
   o[b++]={q:new T.Quaternion().setFromEuler(new T.Euler(s.footP,s.footY,0,'YXZ')),o:s.A}}
  return o}
 begin(){for(const l of this.lod)l.n=0}
 end(){for(const l of this.lod){l.g.instanceCount=l.n;l.mesh.visible=l.n>0;if(l.n)l.tex.needsUpdate=true}}
 /** P: joints in the player's own space, root: where the player stands, k: colours and look */
 add(P,root,k,far){const l=this.lod[far?1:0];if(l.n>=MAX)return;const F=this.frames(P),d=l.tex.image.data,r=l.n++*TX*4,m=new T.Matrix4,out=[];
  F.forEach((f,i)=>{const v=this.inv[i],q=f.q.clone().multiply(v.q);m.makeRotationFromQuaternion(q);const o=v.o.clone().applyQuaternion(q);m.setPosition(f.o.x-o.x,f.o.y-o.y,f.o.z-o.z);m.premultiply(root);const e=m.elements,p=r+i*12;
   d[p]=e[0];d[p+1]=e[4];d[p+2]=e[8];d[p+3]=e[12];d[p+4]=e[1];d[p+5]=e[5];d[p+6]=e[9];d[p+7]=e[13];d[p+8]=e[2];d[p+9]=e[6];d[p+10]=e[10];d[p+11]=e[14];out[i]=m.clone()});
  const c=new T.Color,px=(n,a,b,e,w)=>{const p=r+(B0+n)*4;d[p]=a;d[p+1]=b;d[p+2]=e;d[p+3]=w},col=(n,h,w)=>{c.set(h);px(n,c.r,c.g,c.b,w)};
  col(0,k.skin,k.beard??.3);px(1,k.row||0,k.cell??-1,k.glove?k.big||1:0,k.sleeve?1:0);col(2,k.glove||'#fff',k.f1||0);col(3,k.shoe||'#fff',k.f2||0);col(4,k.sleeve||'#fff',k.hairless?0:1);px(5,k.loose||0,k.seed||0,0,0);col(6,k.accent||'#999',0);col(7,k.ink||'#fff',0);return{out,F}}
}
const twist=q=>{const t=new T.Quaternion(0,q.y,0,q.w);if(t.lengthSq()<1e-6)return new T.Quaternion;t.normalize();if(t.w<0)t.set(-t.x,-t.y,-t.z,-t.w);return t};
const FRAG=`in vec3 vR,vRn,vT,vB;in vec2 vE;flat in int vI;in float vHand;uniform highp sampler2D bones;uniform sampler2D headT,clothT,kitT,namT;uniform vec4 eyeC;uniform vec3 rim;uniform float rimK,fine;
vec4 pr(int k){return texelFetch(bones,ivec2(${B0}+k,vI),0);}
float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
const COLOR=`vec2 bump=vec2(0.);float rough=.86,shade=vE.y;vec3 col;int rg=int(vE.x+.5);vec4 p0=pr(0),p1=pr(1);
if(rg==0){vec4 g2=pr(2),sl=pr(4);col=p0.rgb;rough=.56;
 if(vR.y>1.40&&abs(vR.x)<.17){float u=atan(abs(vR.x),vR.z-.05)/3.14159;vec4 h=texture2D(headT,vec2(u,(vR.y-1.40)/.34));float lum=h.r;
  float n=vn(vR.xy*260.+vR.z*90.)*.5+vn(vR.zy*90.+vR.x*40.)*.5;col*=mix(.93,1.05,n);
  float warm=exp(-pow((vR.y-1.585)/.03,2.))*smoothstep(.09,.15,vR.z);col=mix(col,col*vec3(1.12,.86,.82),warm*.55);
  col*=mix(vec3(.55,.36,.30),vec3(1.),lum);col=mix(col,col*vec3(.86,.60,.58)+vec3(.035,.0,.004),(1.-h.a)/.8*.75);
  vec3 hr=vec3(.021,.016,.013);float bd=h.b*smoothstep(0.,1.,p0.w);bd=p0.w<.45?h.b*p0.w*.9:h.b*min(1.,p0.w);col=mix(col,hr*1.5,bd*.93);col=mix(col,hr,h.g*sl.w);rough=mix(.5,.8,max(h.g,bd));shade=1.;}
 else{col*=mix(.9,1.06,vn(vR.xy*70.+vR.z*50.));if(vHand>-.03&&p1.z>.5){float a=vHand;col=g2.rgb;float r=abs(sin(a*150.));col*=.62+.38*smoothstep(.0,.35,r);if(a<.012)col=mix(col,pr(6).rgb,.92);rough=.8;}
  else if(p1.w>.5&&vHand<=-.004){col=sl.rgb;rough=.85;}else if(vHand>.0){col=mix(col,col*vec3(1.08,.9,.86),.35);}
  shade=mix(.6,1.,shade);col*=shade;}}
else if(rg==1){vec3 q=vec3(abs(vR.x),vR.yz)-eyeC.xyz;float d=length(q.xy)/eyeC.w;vec3 w=vec3(.62,.58,.55);col=mix(w,vec3(.11,.05,.022),smoothstep(.50,.44,d));col=mix(col,vec3(.004),smoothstep(.24,.19,d));col*=mix(1.,.5,smoothstep(.0,.6,q.y/eyeC.w));rough=.12;}
else if(rg==4){col=pr(3).rgb;float y=vR.y;vec3 ac=pr(6).rgb;if(y<.022){col=mix(vec3(.82),ac,step(.012,y)*step(y,.017));}else{float s=fract((vR.z*1.0+vR.y*.7)*26.);if(vR.z>.0&&vR.z<.085&&y<.075&&s<.42)col=ac;if(vR.z>.045&&vR.z<.11&&y>.058)col*=.8+.2*step(.5,fract(vR.z*70.));}rough=.5;col*=mix(.6,1.,shade);}
else{bool sh=rg==2||rg==5;vec4 bx=sh?vec4(-.44,.88,.84,.64):vec4(-.32,.64,.03,1.04);vec2 q=vec2((vR.x-bx.x)/bx.y,(vR.y-bx.z)/bx.w);float f=smoothstep(-.18,.18,vRn.z);vec2 qa=clamp(q,.004,.996);float row=p1.x;
 vec2 oF=vec2(0.,sh?.5:0.),oB=vec2(.5,sh?.5:0.);vec3 c1=texture2D(clothT,qa*.5+oF).rgb,c2=texture2D(clothT,qa*.5+oB).rgb,ct=mix(c2,c1,f);
 float cx=sh?0.:.5;vec2 qb=vec2(1.-qa.x,qa.y);vec3 k1=texture2D(kitT,vec2(cx+qa.x*.25,(3.-row+qa.y)*.25)).rgb,k2=texture2D(kitT,vec2(cx+.25+qb.x*.25,(3.-row+qb.y)*.25)).rgb;col=mix(k2,k1,f);
 bump=(ct.rg-.5)*2.6;if(fine>.5){vec2 w=vR.xy*420.;bump+=(vec2(vn(w),vn(w+9.))-.5)*.05;}
 if(rg==5){bump=vec2(0.);col=mix(pr(6).rgb,vec3(.8,.78,.7),pr(5).y);}
 if(sh&&p1.y>-.5){vec2 n=vec2((.155-vR.x)/.31,(vR.y-1.03)/.31),nc=clamp(n,.02,.98);float cc=mod(p1.y,4.),rr=floor(p1.y/4.),on=step(abs(n.x-.5),.48)*step(abs(n.y-.5),.48)*step(f,.5)*step(float(rg),2.5);col=mix(col,pr(7).rgb,on*texture2D(namT,vec2((cc+nc.x)*.25,1.-(rr+1.-nc.y)*.25)).a);}
 float fs=mix(.62,1.12,ct.b);col*=fs*mix(.58,1.,shade);if(!gl_FrontFacing)col*=.35;rough=sh?.78:.84;}
diffuseColor.rgb=col;`;
const at=f=>new URL(f,import.meta.url).href;
export async function loadPlayer(){const L=new T.TextureLoader,[b,i,head,cloth]=await Promise.all([fetch(at('player.bin')).then(r=>r.arrayBuffer()),fetch(at('player.json')).then(r=>r.json()),L.loadAsync(at('head.png')),L.loadAsync(at('cloth.png'))]);head.wrapS=head.wrapT=T.ClampToEdgeWrapping;head.anisotropy=4;cloth.anisotropy=2;return{buf:b,info:i,texs:{head,cloth}}}
