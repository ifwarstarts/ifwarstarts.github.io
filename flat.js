// the flat map: the same controls as the globe, drawn with plain canvas 2D for devices without WebGL
import{geo,center,biggest}from'./geo.js';
const D=Math.PI/180,U=1000,START=[[[31,73]],[[31,73]],[[41,-95],[56,40]]];START[3]=START[2];START[4]=START[5]=START[0];
// Natural Earth projection (T. Patterson)
const proj=(lon,lat)=>{const p=lat*D,a=p*p,b=a*a;return[lon*D*(.8707-.131979*a+b*(-.013791+b*(.003971*a-.001529*b)))*U,-p*(1.007226+a*(.015085+b*(-.044475+.028874*a-.005916*b)))*U]};
const HW=proj(180,0)[0],HH=proj(0,-90)[1],rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=c=>`rgb(${c.map(Math.round)})`;
const LAND=rgb('#26303b'),HOT=rgb('#86292a'),GOLD=rgb('#a9813c'),NONE=rgb('#151a20'),PICK=rgb('#f0402c'),PICKGOLD=rgb('#f3c566'),PICKNONE=rgb('#5b6167'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>(t=clamp(t,0,1),t*t*(3-2*t));
export async function flat(cv,W,{onPick,onHover}){
  const{arcs,use}=geo(W),x=cv.getContext('2d'),test=document.createElement('canvas').getContext('2d');
  const line=(P,g)=>g.forEach(([a,b],i)=>P[i?'lineTo':'moveTo'](...proj(a,b)));
  const shape=W.c.map(c=>{const P=new Path2D;c.r.forEach((p,n)=>{for(const d of c.box[n][2]>180.01?[0,-360]:c.box[n][0]<-180.01?[0,360]:[0])for(const g of p){line(P,d?g.map(([a,b])=>[a+d,b]):g);P.closePath()}});return P});
  const borders=new Path2D;arcs.forEach((a,i)=>{if(use[i].some(c=>c!==use[i][0]))line(borders,a)});
  const edge=new Path2D;{const e=[];for(let b=-90;b<=90;b+=3)e.push([180,b]);for(let b=90;b>=-90;b-=3)e.push([-180,b]);line(edge,e);edge.closePath()}
  const mid=W.c.map(center);
  // how far each country is from the first strikes, in radians: the red reaches the near ones first
  const angle=([a,b],[c,d])=>Math.acos(clamp(Math.sin(a*D)*Math.sin(c*D)+Math.cos(a*D)*Math.cos(c*D)*Math.cos((b-d)*D),-1,1));
  const reach=START.map(o=>mid.map(m=>Math.min(...o.map(s=>angle(m,s)))));
  const S={x:0,y:0,z:1,tx:0,ty:0,tz:1,sel:-1,hov:-1,war:2,wave:0,to:0,drag:null,last:0,off:false,busy:false,still:matchMedia('(prefers-reduced-motion:reduce)').matches};
  let w=0,h=0,dpr=1,fit=1,ox=.5;   // ox = where the middle of the map sits; a little left when the right edge fades into the text
  const color=(i,war,wave)=>{const c=W.c[i],f=ease((wave-reach[war][i])/.5),on=i===S.sel;if(!c.s)return css(mix(on?PICK:LAND,on?PICKNONE:NONE,f));const s=c.s[war],g=1-ease(s/(on?.5:.3));return css(mix(on?PICK:LAND,on?mix(PICK,PICKGOLD,g):mix(mix(LAND,HOT,Math.sqrt(s)),GOLD,g),f))};
  function paint(x,w,h,k,cx,cy,war,wave,hov,ox=.5){const d=x.canvas.width/w;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,x.canvas.width,x.canvas.height);x.save();x.setTransform(k*d,0,0,k*d,(w*ox-cx*k)*d,(h/2-cy*k)*d);
    x.fillStyle='#070c13';x.fill(edge);x.save();x.clip(edge);shape.forEach((p,i)=>{x.fillStyle=color(i,war,wave);x.fill(p,'evenodd')});
    x.lineJoin='round';x.strokeStyle='#020406';x.lineWidth=(w<600?.8:1.2)/k;x.stroke(borders);
    if(wave>0&&wave<2.4)for(const[a,b]of START[war]){const[p,q]=proj(b,a),r=(60+wave*330),g=x.createRadialGradient(p,q,0,p,q,r),o=(1-ease(wave/2.4))*.9;g.addColorStop(0,`rgba(255,214,160,${o})`);g.addColorStop(.18,`rgba(255,110,40,${o*.6})`);g.addColorStop(1,'rgba(255,60,20,0)');x.globalCompositeOperation='lighter';x.fillStyle=g;x.fillRect(p-r,q-r,2*r,2*r);x.globalCompositeOperation='source-over'}
    for(const i of[hov,S.sel])if(i>=0){x.strokeStyle='#ff8a78';x.lineWidth=1.4/k;x.stroke(shape[i])}x.restore();
    x.strokeStyle='#4b86c966';x.lineWidth=1.2/k;x.stroke(edge);
    if(S.sel>=0){const b=biggest(W.c[S.sel]);if(Math.max(b[2]-b[0],b[3]-b[1])*D*U*k<14){const[p,q]=proj(mid[S.sel][1],mid[S.sel][0]);x.strokeStyle='#ff8a78';x.lineWidth=2/k;x.beginPath();x.arc(p,q,13/k,0,7);x.stroke()}}x.restore()}
  const lim=()=>{const a=Math.max(0,HW-w/2/(fit*S.tz)*.9),b=Math.max(0,HH-h/2/(fit*S.tz)*.7);S.tx=clamp(S.tx,-a,a);S.ty=clamp(S.ty,-b,b)};
  function size(){w=cv.clientWidth;h=cv.clientHeight;if(!w||!h)return;dpr=Math.min(devicePixelRatio,2);cv.width=w*dpr;cv.height=h*dpr;const wide=innerWidth>820;ox=wide?.475:.5;fit=Math.min(w*(wide?.87:.95)/(2*HW),h*(wide?.8:.64)/(2*HH));lim();wake()}
  // draws only while something moves, so it stays light on weak devices
  function frame(now){const dt=Math.min(.05,(now-S.last)/1000||.016);S.last=now;const e=S.still?1:1-Math.exp(-dt*(S.drag?18:4.5));for(const a of['x','y','z'])S[a]+=(S['t'+a]-S[a])*e;
    if(S.wave<S.to)S.wave=S.still?S.to:Math.min(S.to,S.wave+dt*.62);
    const near=Math.abs(S.tx-S.x)+Math.abs(S.ty-S.y)<.3&&Math.abs(S.tz-S.z)<.002;if(near){S.x=S.tx;S.y=S.ty;S.z=S.tz}
    if(w&&h)paint(x,w,h,fit*S.z,S.x,S.y,S.war,S.wave,S.hov,ox);S.busy=!S.off&&!(near&&S.wave>=S.to);if(S.busy)requestAnimationFrame(frame)}
  function wake(){if(S.busy||S.off)return;S.busy=true;S.last=performance.now();requestAnimationFrame(frame)}
  new ResizeObserver(size).observe(cv);size();
  const at=e=>{const b=cv.getBoundingClientRect(),k=fit*S.z,p=(e.clientX-b.left-w*ox)/k+S.x,q=(e.clientY-b.top-h/2)/k+S.y;return shape.findIndex(s=>test.isPointInPath(s,p,q,'evenodd'))};
  cv.addEventListener('pointerdown',e=>{S.drag={x:e.clientX,y:e.clientY,a:S.tx,b:S.ty,far:0};cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{const d=S.drag;if(d){const a=e.clientX-d.x,b=e.clientY-d.y,k=fit*S.z;d.far=Math.max(d.far,Math.hypot(a,b));S.tx=d.a-a/k;S.ty=d.b-b/k;lim();wake();return}
    const i=at(e);if(i!==S.hov){S.hov=i;cv.style.cursor=i<0?'grab':'pointer';onHover(i);wake()}});
  const up=e=>{const d=S.drag;S.drag=null;if(d&&e.type==='pointerup'&&d.far<6){const i=at(e);if(i>=0)onPick(i)}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{S.hov=-1;onHover(-1);wake()});
  const zoom=q=>{S.tz=clamp(S.tz*q,1,12);lim();wake()};cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015))},{passive:false});
  const closeup=i=>{const b=biggest(W.c[i]);return clamp(.25/Math.max((b[2]-b[0])/360,(b[3]-b[1])/180),1.25,6)};
  return{S,
    // a square picture of the chosen country after the war, fading out where the card text begins
    snap(n,i){const c=document.createElement('canvas');c.width=c.height=n;const y=c.getContext('2d'),k=n/(2*HW)*Math.max(1.6,closeup(S.sel)*1.1),[p,q]=proj(mid[S.sel][1],mid[S.sel][0]);paint(y,n,n,k,p-.04*n/k,q,i,9,-1);
      y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='destination-out';const g=y.createLinearGradient(n*.8,0,n,0);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');y.fillStyle=g;y.fillRect(0,0,n,n);return c},
    select(i){S.sel=i;if(i<0){S.tz=1;S.tx=S.ty=0}else{S.tz=closeup(i);[S.tx,S.ty]=proj(mid[i][1],mid[i][0])}lim();wake()},
    swap(i){S.war=i;wake()},war(i){S.war=i;S.wave=0;S.to=5;wake()},jump(i){S.war=i;S.wave=S.to=5;wake()},peace(){S.to=S.wave=0;wake()},
    look(){S.tz=1;S.tx=S.ty=0;wake()},zoom,turn(d){S.tx+=d*D*U/S.tz;lim();wake()},run(v){S.off=!v;if(v)wake()}}
}
