// Sky dome with a disc, mist and tree lines, and still water that reflects the real scene.
import { THREE } from './stage.js';
const N = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+17.1;a*=.5;}return s;}`;
const C = (c) => new THREE.Color(c);

export function sky(world, o = {}) {
  const u = { t: { value: 0 }, top: { value: C(o.top) }, hor: { value: C(o.hor) }, tree: { value: C(o.tree) }, disc: { value: C(o.disc || '#fff') },
    dir: { value: new THREE.Vector3(...(o.dir || [0, .2, -1])).normalize() }, size: { value: o.size || .05 }, halo: { value: o.halo ?? .5 },
    th: { value: o.treeH ?? .05 }, cloud: { value: o.cloud ?? .3 }, power: { value: o.power ?? 1.6 }, flash: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;uniform float t,size,halo,th,cloud,power,flash;uniform vec3 top,hor,tree,disc,dir;${N}
    void main(){vec3 d=normalize(p);float y=max(d.y,0.),az=atan(d.x,-d.z);vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.62));
    float a=acos(clamp(dot(d,dir),-1.,1.));float cl=fbm(vec2(az*3.+t*.006,y*9.-t*.002));c=mix(c,mix(hor,disc,.35),smoothstep(.45,.85,cl)*cloud*smoothstep(0.,.12,y));
    c+=disc*halo*(exp(-a*7.)*.55+exp(-a*2.4)*.22);float dk=smoothstep(size,size*.96,a);c=mix(c,disc*power*(.86+.14*fbm(d.xy*26.)),dk*(1.-.35*smoothstep(.5,.8,cl)*cloud));
    c+=flash*vec3(.8,.9,1.)*(.35+cl);
    float h1=th*(.55+.9*fbm(vec2(az*7.,2.))+.30*fbm(vec2(az*60.,5.))),h0=th*.62*(.35+1.1*fbm(vec2(az*11.+4.,9.))+.5*fbm(vec2(az*90.,3.)));
    c=mix(c,mix(hor,tree,.42),smoothstep(.0016,-.0016,y-h1));c=mix(c,mix(hor,tree,.78),smoothstep(.0014,-.0014,y-h0));
    c=mix(c,hor,exp(-y*70.)*.62);c+=(h2(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` }));
  m.renderOrder = -10; m.frustumCulled = false; world.add(m); return { mesh: m, u };
}

export function water(st, world, o = {}) {
  const { renderer, scene, camera } = st, rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType });
  const rings = Array.from({ length: 10 }, () => new THREE.Vector3(0, 0, 99));
  const u = { t: { value: 0 }, R: { value: rt.texture }, res: { value: new THREE.Vector2(1, 1) }, deep: { value: C(o.deep) }, hor: { value: C(o.hor) },
    amp: { value: o.amp ?? .3 }, scale: { value: o.scale ?? 1 }, fog: { value: o.fog ?? .01 }, rings: { value: rings }, mirror: { value: o.mirror ?? .9 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: u, fog: false,
    vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 w;uniform float t,amp,scale,fog,mirror;uniform sampler2D R;uniform vec2 res;uniform vec3 deep,hor,rings[10];${N}
    float H(vec2 p){return ns(p*vec2(.5,1.1)+vec2(t*.22,t*.12))*.6+ns(p*vec2(1.5,2.6)-vec2(t*.3,t*.2))*.28+ns(p*4.7+vec2(t*.5,-t*.36))*.12;}
    void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;vec2 p=w.xz*scale;float e=.04;float k=H(p);vec2 g=vec2(H(p+vec2(e,0.))-k,H(p+vec2(0.,e))-k)/e*amp;
    for(int i=0;i<10;i++){vec2 q=w.xz-rings[i].xy;float r=length(q),a=rings[i].z;if(a<4.){float s=r-a*.95;g+=q/max(r,.01)*sin(s*15.)*exp(-s*s*9.)*exp(-a*1.1)*.5;}}
    g*=1./(1.+D*.022);vec3 n=normalize(vec3(-g.x,1.,-g.y));vec2 uv=gl_FragCoord.xy/res+vec2(-g.x*.10,-abs(g.y)*.16)*clamp(9./D,.12,1.);uv=clamp(uv,.002,.998);
    vec3 rf=texture2D(R,uv).rgb;float f=.10+.90*pow(1.-max(dot(n,v),0.),3.2);vec3 c=mix(deep,rf,clamp(f*mirror+.06,0.,1.));
    c=mix(c,hor,1.-exp(-D*D*fog*fog));c+=(h2(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` }));
  scene.add(m);
  const clip = [new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)], v = new THREE.Vector2(); let ri = 0;
  return { mesh: m, u, ring(x, z) { rings[ri++ % 10].set(x, z, 0); }, before: null, after: null,
    pass(dt = 0) {
      rings.forEach((r) => { r.z += dt; }); renderer.getDrawingBufferSize(v); u.res.value.copy(v);
      const W = Math.max(2, Math.round(v.x * .5)), Hh = Math.max(2, Math.round(v.y * .5)); if (rt.width !== W || rt.height !== Hh) rt.setSize(W, Hh);
      m.visible = false; world.scale.y = -1; world.updateMatrixWorld(true); this.before && this.before(); renderer.clippingPlanes = clip;
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null);
      renderer.clippingPlanes = []; this.after && this.after(); world.scale.y = 1; world.updateMatrixWorld(true); m.visible = true;
    } };
}
