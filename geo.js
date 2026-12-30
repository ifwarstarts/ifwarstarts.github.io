// borders: decode the shared arcs once and build rings and boxes for each country (used by the globe and the flat map)
export function geo(W){
  if(W.geo)return W.geo;
  const {scale:k,translate:o}=W.t,arcs=W.arcs.map(a=>{let x=0,y=0;return a.map(([p,q])=>[(x+=p)*k[0]+o[0],(y+=q)*k[1]+o[1]])});
  const ring=R=>R.flatMap((i,n)=>{const a=i>=0?arcs[i]:[...arcs[~i]].reverse();return n?a.slice(1):a});
  // rings that cross the 180° line (Russia, Fiji) are unrolled, then drawn and tested with a 360° shift
  const whole=g=>{let d=0;return g.map(([x,y],i)=>{if(i){const j=x-g[i-1][0];if(j>180)d-=360;else if(j<-180)d+=360}return[x+d,y]})};
  const use=arcs.map(()=>[]);
  W.c.forEach((c,ci)=>{c.r=c.p.map(p=>p.map(q=>c.k==='ATA'?ring(q):whole(ring(q))));c.box=c.r.map(([a])=>a.reduce((b,[x,y])=>[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)],[999,999,-999,-999]));c.p.flat(2).forEach(i=>use[i<0?~i:i].push(ci))});
  return W.geo={arcs,use}}
export const center=c=>c.ll||[(c.box[0][1]+c.box[0][3])/2,(c.box[0][0]+c.box[0][2])/2];
export const biggest=c=>c.box.reduce((m,q)=>(q[2]-q[0])*(q[3]-q[1])>(m[2]-m[0])*(m[3]-m[1])?q:m);
