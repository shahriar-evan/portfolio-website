// Shirts and trousers, painted for each match. Every design is drawn here from two team colours.
const C=512,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export const shadeOf=(h,k)=>'#'+rgb(h).map(v=>Math.max(0,Math.min(255,Math.round(k<=1?v*k:v+(255-v)*(k-1)))).toString(16).padStart(2,'0')).join('');
export const light=h=>{const[r,g,b]=rgb(h);return r*.3+g*.59+b*.11>150};
const X=x=>(x+.44)/.88*C,Y=y=>(1.48-y)/.64*C,TX=x=>(x+.32)/.64*C,TY=y=>(1.07-y)/1.04*C;
export const DESIGNS={
 classic(c,b,y){c.fillStyle=y;for(const s of[-1,1]){c.beginPath();c.moveTo(X(s*.075),Y(1.5));c.lineTo(X(s*.22),Y(1.39));c.lineTo(X(s*.45),Y(1.18));c.lineTo(X(s*.45),Y(1.5));c.fill();c.fillRect(X(s*.165)-(s>0?0:16),Y(1.25),16,C)}},
 stripes(c,b,y){c.fillStyle=y;for(let i=-9;i<10;i++)if(i%2)c.fillRect(X(i*.048)-X(0)+C/2-7,0,14,C)},
 hoops(c,b,y){c.fillStyle=y;for(let i=0;i<4;i++)c.fillRect(0,Y(1.24-i*.095),C,26)},
 sash(c,b,y){c.fillStyle=y;c.beginPath();c.moveTo(X(.22),Y(1.44));c.lineTo(X(.10),Y(1.48));c.lineTo(X(-.24),Y(.94));c.lineTo(X(-.24),Y(.82));c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.moveTo(X(.235),Y(1.43));c.lineTo(X(.225),Y(1.44));c.lineTo(X(-.24),Y(.81));c.lineTo(X(-.24),Y(.79));c.fill()},
 fade(c,b,y){const g=c.createLinearGradient(0,Y(1.36),0,Y(.88));g.addColorStop(0,b);g.addColorStop(1,y);c.fillStyle=g;c.fillRect(0,0,C,C);c.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<16;i++)for(let j=0;j<18;j++){const r=5.5*(j/18);c.beginPath();c.arc(i*34+(j%2)*17,Y(1.3)+j*22,r,0,7);c.fill()}},
 bolt(c,b,y){c.fillStyle=y;c.beginPath();c.moveTo(0,Y(1.18));for(let i=0;i<=12;i++)c.lineTo(i*C/12,Y(1.17-(i%2)*.10));c.lineTo(C,Y(.98));for(let i=12;i>=0;i--)c.lineTo(i*C/12,Y(1.0-(i%2)*.10));c.fill();c.fillStyle=shadeOf(b,.55);c.fillRect(0,Y(.92),C,C)},
 royal(c,b,y){c.fillStyle='#14161c';c.fillRect(0,0,C,C);c.strokeStyle='#d9a83c';c.lineWidth=2.4;for(let i=-14;i<15;i++){c.globalAlpha=.55;c.beginPath();c.moveTo(C/2,Y(1.5)+i*36);c.lineTo(0,Y(1.5)+i*36+190);c.moveTo(C/2,Y(1.5)+i*36);c.lineTo(C,Y(1.5)+i*36+190);c.stroke()}c.globalAlpha=1;c.fillStyle='#d9a83c';for(const s of[-1,1])c.fillRect(X(s*.165)-(s>0?0:12),Y(1.25),12,C)}};
/** Fills one row of the kit sheet. o: b shirt, y second colour, t trousers, design, team, white */
export function paintKit(sq,row,o){const c=sq.kit.getContext('2d');
 for(let s=0;s<4;s++){c.save();c.translate(s*C,row*C);c.beginPath();c.rect(0,0,C,C);c.clip();c.fillStyle=s<2?o.b:o.t;c.fillRect(0,0,C,C);
  if(s<2){if(o.white){c.fillStyle=o.y;for(const k of[-1,1])c.fillRect(X(k*.168)-3,Y(1.26),5,C);c.fillRect(0,Y(1.21),0,0)}else DESIGNS[o.design||'classic'](c,o.b,o.y);
   for(const k of[-1,1]){c.save();c.translate(X(k*.187),Y(1.384));c.rotate(k*Math.atan2(.19,.166)*(C/.64)/(C/.88)*.0+k*Math.atan2(.19*C/.64,.166*C/.88));c.fillStyle=o.white?o.y:o.y;c.fillRect(k>0?.79*170:-.79*170-12,-80,12,160);c.restore()}
   if(s===0){const ink=o.ink;c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';if(o.team){c.font=`900 ${o.white?0:32}px Saira`;if(!o.white){c.lineWidth=7;c.strokeStyle=o.inkEdge||'rgba(0,0,0,.25)';c.strokeText(o.team,C/2,Y(1.205),118);c.fillText(o.team,C/2,Y(1.205),118)}}
    // Small ball and stumps badge on the chest, and a plain maker's mark
    const bx=X(.082),by=Y(1.30);c.fillStyle=o.y===o.b?'#fff':o.white?o.cap:o.ink;c.beginPath();c.moveTo(bx-13,by-14);c.lineTo(bx+13,by-14);c.lineTo(bx+13,by+4);c.quadraticCurveTo(bx+11,by+14,bx,by+19);c.quadraticCurveTo(bx-11,by+14,bx-13,by+4);c.fill();c.fillStyle=o.white?'#fff':o.b;for(const q of[-6,0,6])c.fillRect(bx+q-1.3,by-8,2.6,17);c.fillStyle=o.white?o.cap:ink;c.fillRect(X(-.095),Y(1.303),22,4);c.fillRect(X(-.095)+5,Y(1.303)+7,17,4)}}
  else{if(!o.white||o.y!==o.t){c.fillStyle=o.y;for(const k of[-1,1]){c.beginPath();c.moveTo(TX(k*.165),TY(1.05));c.lineTo(TX(k*.180),TY(1.05));c.lineTo(TX(k*.262),TY(.05));c.lineTo(TX(k*.240),TY(.05));c.fill()}}}
  c.restore()}sq.kt.needsUpdate=true}
/** Names and numbers for the backs: a list of [name, number] */
export function paintNames(sq,list,ink){const c=sq.nam.getContext('2d'),S=256;c.clearRect(0,0,1024,1024);c.fillStyle='#fff';c.textAlign='center';list.forEach(([n,k],i)=>{const x=(i%4)*S+S/2,y=Math.floor(i/4)*S;c.font='800 34px Saira';c.fillText(n.toUpperCase(),x,y+44,S-24);c.font='900 172px Saira';c.fillText(k,x,y+196,S-30)});sq.nt.needsUpdate=true}
