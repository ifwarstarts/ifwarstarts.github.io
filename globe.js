import * as T from './vendor/three.module.js';
import{geo,center,biggest}from'./geo.js';
export const LOOKS={
  lights:{sea:'#05080d',land:'#18202a',hot:'#8f1d17',dead:'#07080a',none:'#0d1117',line:'#000204',lineOp:1,lineW:1.7,pick:'#f0331f',sel:'#ff8a78',air:'#4b86c9',lights:1},
  graphite:{sea:'#1b1e20',land:'#e6e0d3',hot:'#c93a26',dead:'#c93a26',none:'#6d6c68',line:'#17191a',lineOp:.8,lineW:1.3,pick:'#e02a14',sel:'#ffffff',air:'#aab4ba',lights:0},
  light:{sea:'#d3dade',land:'#fbfaf7',hot:'#d9402b',dead:'#d9402b',none:'#b9bcbb',line:'#2b2f31',lineOp:.7,lineW:1.3,pick:'#e02a14',sel:'#17191a',air:'#ffffff',lights:0}};
const D=Math.PI/180,xyz=(lon,lat,r=1)=>[r*Math.cos(lat*D)*Math.sin(lon*D),r*Math.sin(lat*D),r*Math.cos(lat*D)*Math.cos(lon*D)];
export async function globe(cv,look,W,{onPick,onHover,onSlow}){
  const L=LOOKS[look],r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,2));
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,30),root=new T.Group();sc.add(root);
  const{arcs,use}=geo(W);
  const seam=([a,b],[c,d])=>Math.abs(Math.abs(a)-180)<.01&&Math.abs(Math.abs(c)-180)<.01;
  const res={value:new T.Vector2(1,1)};
  const segs=(list,h)=>{const a=[],b=[],e=[],ix=[];for(const l of list)for(let i=1;i<l.length;i++)if(!seam(l[i-1],l[i])&&l[i][1]>-89){const p=xyz(...l[i-1],h),q=xyz(...l[i],h),n=a.length/3;for(const c of[[0,-1],[0,1],[1,-1],[1,1]]){a.push(...p);b.push(...q);e.push(...c)}ix.push(n,n+1,n+2,n+2,n+1,n+3)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('to',new T.Float32BufferAttribute(b,3));g.setAttribute('e',new T.Float32BufferAttribute(e,2));g.setIndex(ix);return g};
  const lines=(g,color,op,px)=>{const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{res,c:{value:new T.Color(color)},op:{value:op},px:{value:px}},
    vertexShader:`attribute vec3 to;attribute vec2 e;uniform vec2 res;uniform float px;varying float s,rim;void main(){vec4 a=modelViewMatrix*vec4(position,1.),b=modelViewMatrix*vec4(to,1.),m=e.x<.5?a:b;vec4 p=projectionMatrix*a,q=projectionMatrix*b;vec2 d=(q.xy/q.w-p.xy/p.w)*res;d=length(d)<1e-5?vec2(1.,0.):normalize(d);vec4 o=e.x<.5?p:q;o.xy+=(vec2(-d.y,d.x)*e.y+d*(e.x*2.-1.)*.5)*(px+1.)/res*o.w;s=e.y;rim=dot(normalize(normalMatrix*position),normalize(-m.xyz));gl_Position=o;}`,
    fragmentShader:`uniform vec3 c;uniform float op,px;varying float s,rim;void main(){float d=(1.-abs(s))*(px+1.)*.5;gl_FragColor=vec4(c,op*smoothstep(0.,1.,d)*smoothstep(.02,.35,rim));
    #include <colorspace_fragment>
    }`}));m.frustumCulled=false;root.add(m);return m};
  lines(segs(arcs.filter((_,i)=>use[i].some(c=>c!==use[i][0])),1.0012),L.line,L.lineOp,innerWidth<821?1:L.lineW).renderOrder=2;
  const selLine=lines(new T.BufferGeometry(),L.sel,1,1.4);selLine.renderOrder=4;selLine.visible=false;
  const hovLine=lines(new T.BufferGeometry(),L.sel,.85,1.4);hovLine.renderOrder=3;hovLine.visible=false;
  const outline=(m,i,h)=>{m.geometry.dispose();m.visible=i>=0;m.geometry=i<0?new T.BufferGeometry():segs(W.c[i].p.flat(2).map(a=>a<0?~a:a).filter(a=>use[a].filter(q=>q===i).length<2).map(a=>arcs[a]),h)};
  // flat maps drawn to canvas: red = share who starve, green = land, blue = no data
  const paint=(w,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=w/2;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,w/2);const s=w/360;
    fn((c,col)=>{x.fillStyle=x.strokeStyle=col;x.lineWidth=1;x.beginPath();c.r.forEach((p,n)=>{for(const d of c.box[n][2]>180.01?[0,-360]:c.box[n][0]<-180.01?[0,360]:[0])for(const g of p){g.forEach(([a,b],i)=>x[i?'lineTo':'moveTo']((a+d+180)*s,(90-b)*s));x.closePath()}});x.fill('evenodd');x.stroke()});
    const t=new T.CanvasTexture(c);t.anisotropy=8;t.wrapS=T.RepeatWrapping;return t};
  const drawn=[],wars=i=>drawn[i]??=paint(4096,f=>W.c.forEach(c=>f(c,`rgb(${c.s?Math.round(c.s[i]*255):0},255,${c.s?0:255})`))),none=paint(64,()=>{});
  const C=c=>({value:new T.Color(c)}),V=(lat,lon)=>new T.Vector3(...xyz(lon,lat));
  const START=[[V(31,73),V(31,73)],[V(31,73),V(31,73)],[V(41,-95),V(56,40)]];START[3]=START[2];START[4]=START[5]=START[0];   // 3, 4, 5 = the same wars with no food wasted
  const U={war:{value:wars(2)},pick:{value:none},sea:C(L.sea),land:C(L.land),hot:C(L.hot),dead:C(L.dead),none:C(L.none),air:C(L.air),pickc:C(L.pick),lit:{value:L.lights},wave:{value:0},t:{value:0},o1:{value:START[2][0]},o2:{value:START[2][1]}};
  const NOISE=`float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
  uniform vec3 o1,o2;uniform float wave,t;
  float front(vec3 p){float d=min(acos(clamp(dot(p,o1),-1.,1.)),acos(clamp(dot(p,o2),-1.,1.)));return smoothstep(0.,.5,wave-d+(fbm(p*3.)-.5)*.5);}`;
  const VS=`varying vec3 w,v,N;varying vec2 q;void main(){q=uv;w=normalize(position);vec4 e=modelViewMatrix*vec4(position,1.);v=-e.xyz;N=normalMatrix*normal;gl_Position=projectionMatrix*e;}`;
  const uvw=`vec2 ll(vec3 p){return vec2(atan(p.x,p.z)/6.2831853+.5,asin(clamp(p.y,-1.,1.))/3.1415927+.5);}`;
  root.add(new T.Mesh(new T.SphereGeometry(1,160,80),new T.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:NOISE+uvw+`
  uniform sampler2D war,pick;uniform vec3 pickc,sea,land,hot,dead,none,air;uniform float lit;varying vec3 w,v,N;
  void main(){vec3 p=normalize(w);vec2 u=ll(p);vec2 dx=dFdx(u),dy=dFdy(u);if(abs(dx.x)>.5)dx=vec2(0.);if(abs(dy.x)>.5)dy=vec2(0.);
    vec4 m=textureGrad(war,u,dx,dy);float s=textureGrad(pick,u,dx,dy).r,f=front(p),share=m.g>.01?m.r/m.g:0.,nod=m.g>.01?m.b/m.g:0.;
    vec3 nn=normalize(N),V=normalize(v);float key=max(dot(nn,normalize(vec3(-.5,.6,.75))),0.),fr=1.-max(dot(nn,V),0.);
    vec3 c=mix(land,none,nod*.7*f);
    if(lit>.5){
      vec3 grd=mix(sea,c,m.g)*(.75+.6*key);grd=mix(grd,mix(grd,hot,.55),m.g*f*share*(1.-nod));
      float edge=f*(1.-f)*4.;grd=mix(grd,vec3(.46,.25,.045)*(.7+.6*key),m.g*f*(1.-nod)*(1.-smoothstep(0.,.3,share)));c=grd;   // places with enough food turn gold
      c+=vec3(1.,.32,.1)*edge*(.10+.5*m.g*share);}
    else{c=mix(c,hot,f*pow(share,.8)*(1.-nod));c=mix(sea,c,m.g);c*=.66+.46*key;c+=.05*pow(max(dot(reflect(-normalize(vec3(-.5,.6,.75)),nn),V),0.),20.);}
    vec3 pk=mix(pickc,mix(vec3(.80,.46,.09),vec3(.33,.35,.37),nod),f*(1.-smoothstep(0.,.5,share)));c=mix(c,pk*(.62+.55*key)*(lit>.5?1.-.22*f*share:1.)+(lit>.5?max(c-pickc*.2,0.)*.45:vec3(0.)),s*.94);
    c=mix(c,air,pow(fr,3.5)*(lit>.5?.55:.35)*(1.-.6*f));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`})));
  // soot: a thin shell of smoke that follows the front
  root.add(new T.Mesh(new T.SphereGeometry(1.018,128,64),new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:VS,fragmentShader:NOISE+`uniform float lit;varying vec3 w,v,N;
  void main(){vec3 p=normalize(w);float f=front(p),a=fbm(p*3.2+vec3(t*.02,0.,t*.013)+fbm(p*5.-t*.015)*1.3);float d=smoothstep(.46,.86,a)*f*(lit>.5?.5:.42);
    float key=max(dot(normalize(N),normalize(vec3(-.5,.6,.75))),0.);vec3 c=lit>.5?vec3(.09,.075,.07)*(.6+key):vec3(.15,.13,.12)*(.6+.7*key);gl_FragColor=vec4(c,d);
    #include <colorspace_fragment>
  }`})));
  const S={lon:-20,lat:18,tlon:-20,tlat:18,z:1,tz:1,sel:-1,hov:-1,drag:null,idle:0,war:2,to:0,wave:0,last:0,still:matchMedia('(prefers-reduced-motion:reduce)').matches};
  function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r.setSize(w,h,false);res.value.set(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();S.base=1.17/Math.sin(13*D)/Math.min(1,w/h)}
  new ResizeObserver(size).observe(cv);size();
  const ray=new T.Raycaster(),ball=new T.Sphere(new T.Vector3(),1);
  function at(e){const b=cv.getBoundingClientRect(),p=new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),q=new T.Vector3();ray.setFromCamera(p,cam);if(!ray.ray.intersectSphere(ball,q))return-1;
    root.worldToLocal(q);const lon0=Math.atan2(q.x,q.z)/D,lat=Math.asin(q.y)/D,find=lon=>{const hit=g=>{let c=false;for(let i=0,j=g.length-1;i<g.length;j=i++){const[a,b]=g[i],[d,f]=g[j];if((b>lat)!==(f>lat)&&lon<(d-a)*(lat-b)/(f-b)+a)c=!c}return c};
    return W.c.findIndex(c=>c.box.some((b,i)=>lon>=b[0]&&lon<=b[2]&&lat>=b[1]&&lat<=b[3]&&hit(c.r[i][0])&&!c.r[i].slice(1).some(hit)))};
    for(const d of[0,360,-360]){const i=find(lon0+d);if(i>=0)return i}return-1}
  cv.addEventListener('pointerdown',e=>{S.drag={x:e.clientX,y:e.clientY,lon:S.tlon,lat:S.tlat,far:0};cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{const d=S.drag;if(d){const a=e.clientX-d.x,b=e.clientY-d.y,q=.22/S.z;d.far=Math.max(d.far,Math.hypot(a,b));S.tlon=d.lon-a*q;S.tlat=Math.max(-80,Math.min(80,d.lat+b*q));S.idle=0;return}
    const h=at(e);if(h!==S.hov){S.hov=h;outline(hovLine,h===S.sel?-1:h,1.002);cv.style.cursor=h<0?'grab':'pointer';onHover(h)}});
  const up=e=>{const d=S.drag;S.drag=null;if(d&&e.type==='pointerup'&&d.far<6){const h=at(e);if(h>=0)onPick(h)}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{S.hov=-1;outline(hovLine,-1);onHover(-1)});
  cv.addEventListener('wheel',e=>{e.preventDefault();S.tz=Math.max(.8,Math.min(5,S.tz*Math.exp(-e.deltaY*.0015)))},{passive:false});
  // too slow to be worth watching (under 10 frames a second, usually no graphics card): offer the flat map
  let slow=0,seen=0;const watch=ms=>{if(seen>60||document.hidden||ms>1500)return;if(++seen>5&&ms>100&&++slow>=12){seen=99;onSlow?.()}};
  cv.addEventListener('webglcontextlost',()=>onSlow?.());
  function frame(now){if(S.off)return;if(S.last)watch(now-S.last);const dt=Math.min(.05,(now-S.last)/1000||0);S.last=now;S.idle+=dt;
    if(!S.still&&!S.drag&&S.sel<0&&S.idle>1.2)S.tlon+=dt*3.2;
    const e=S.still?1:1-Math.exp(-dt*(S.drag?18:3.6));S.lon+=(S.tlon-S.lon)*e;S.lat+=(S.tlat-S.lat)*e;S.z+=(S.tz-S.z)*e;
    if(S.wave<S.to)S.wave=S.still?S.to:Math.min(S.to,S.wave+dt*.62);U.wave.value=S.wave;U.t.value=now/1000;
    root.rotation.set(S.lat*D,-S.lon*D,0,'XYZ');cam.position.z=1+(S.base-1)/S.z;r.render(sc,cam);requestAnimationFrame(frame)}
  requestAnimationFrame(frame);
  return{S,
    // a square picture of the chosen country after the war, drawn off to the side of the live view
    snap(n,i){const keep=[S.lon,S.lat,S.z,U.wave.value,U.war.value,U.o1.value,U.o2.value,cam.aspect,cam.position.z,r.getPixelRatio()],hov=hovLine.visible;hovLine.visible=false;
      U.war.value=wars(i);U.o1.value=START[i][0];U.o2.value=START[i][1];U.wave.value=4;r.setPixelRatio(1);r.setSize(n,n,false);res.value.set(n,n);cam.aspect=1;cam.updateProjectionMatrix();root.rotation.set(S.tlat*D,-S.tlon*D,0,'XYZ');cam.position.z=1+(1.17/Math.sin(13*D)-1)/Math.min(1.1,S.tz);r.render(sc,cam);
      const c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(cv,0,0);
      [,,,U.wave.value,U.war.value,U.o1.value,U.o2.value]=keep;hovLine.visible=hov;r.setPixelRatio(keep[9]);size();return c},
    select(i){S.sel=i;U.pick.value!==none&&U.pick.value.dispose();U.pick.value=none;outline(selLine,i,1.003);if(i<0){S.tz=1;S.idle=0;return}
      const c=W.c[i];U.pick.value=paint(2048,f=>f(c,'#fff'));
      const[lat,lon]=center(c);S.tlat=Math.max(-62,Math.min(62,lat));S.tlon=S.lon+((lon-S.lon)%360+540)%360-180;
      const b=biggest(c);S.tz=Math.max(1.05,Math.min(1.75,38/Math.max(8,b[2]-b[0],(b[3]-b[1])*1.4)))},
    swap(i){S.war=i;U.war.value=wars(i)},
    war(i){S.war=i;U.war.value=wars(i);U.o1.value=START[i][0];U.o2.value=START[i][1];S.wave=0;S.to=4},
    jump(i){this.war(i);S.wave=4},run(v){const was=S.off;S.off=!v;if(v&&was){S.last=0;requestAnimationFrame(frame)}},peace(){S.to=S.wave=0},look(lat,lon){S.tlat=lat;S.tlon=S.lon+((lon-S.lon)%360+540)%360-180;S.idle=-4},zoom(q){S.tz=Math.max(.8,Math.min(5,S.tz*q))},turn(d){S.tlon+=d;S.idle=0}}
}
